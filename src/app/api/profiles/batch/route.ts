import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { wss } from '../../ws/route'

export async function POST(request: Request) {
  try {
    const { operation, profileIds, tags } = await request.json()

    switch (operation) {
      case 'addTags': {
        const updatedProfiles = await Promise.all(
          profileIds.map(async (profileId: string) => {
            const profile = await prisma.profile.update({
              where: { id: profileId },
              data: {
                tags: {
                  connectOrCreate: tags.map((tag: string) => ({
                    where: { name: tag },
                    create: { name: tag },
                  })),
                },
              },
              include: {
                tags: true,
              },
            })
            return profile
          })
        )

        // Notify connected clients about the update
        wss?.clients.forEach((client) => {
          if (client.readyState === client.OPEN) {
            client.send(JSON.stringify({
              type: 'PROFILES_UPDATED',
              data: updatedProfiles,
            }))
          }
        })

        return NextResponse.json({ profiles: updatedProfiles })
      }

      case 'removeTags': {
        const updatedProfiles = await Promise.all(
          profileIds.map(async (profileId: string) => {
            const profile = await prisma.profile.update({
              where: { id: profileId },
              data: {
                tags: {
                  disconnect: tags.map((tag: string) => ({
                    name: tag,
                  })),
                },
              },
              include: {
                tags: true,
              },
            })
            return profile
          })
        )

        // Notify connected clients about the update
        wss?.clients.forEach((client) => {
          if (client.readyState === client.OPEN) {
            client.send(JSON.stringify({
              type: 'PROFILES_UPDATED',
              data: updatedProfiles,
            }))
          }
        })

        return NextResponse.json({ profiles: updatedProfiles })
      }

      default:
        return NextResponse.json(
          { error: 'Invalid operation' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Error in batch operation:', error)
    return NextResponse.json(
      { error: 'Failed to perform batch operation' },
      { status: 500 }
    )
  }
} 