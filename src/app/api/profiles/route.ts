import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const profiles = await prisma.profile.findMany({
      include: {
        tags: true,
        locations: true,
      },
    })
    return NextResponse.json(profiles)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch profiles' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const profile = await prisma.profile.create({
      data: {
        name: body.name,
        email: body.email,
        phoneNumber: body.phoneNumber,
        profilePicture: body.profilePicture,
        tags: {
          create: body.tags?.map((tag: string) => ({ name: tag })) || [],
        },
        locations: {
          create: body.locations?.map((loc: { name: string; latitude: number; longitude: number }) => ({
            name: loc.name,
            latitude: loc.latitude,
            longitude: loc.longitude,
          })) || [],
        },
      },
      include: {
        tags: true,
        locations: true,
      },
    })
    return NextResponse.json(profile)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create profile' }, { status: 500 })
  }
} 