import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Tag,
  Wrap,
  WrapItem,
  Avatar,
  Divider,
  Card,
  CardBody,
  SimpleGrid,
} from '@chakra-ui/react'

async function getProfile(id: string) {
  try {
    return await prisma.profile.findUnique({
      where: { id },
      include: {
        tags: true,
        skills: true,
        interests: true,
        accomplishments: true,
        locations: true,
      },
    })
  } catch (error) {
    console.error('Error fetching profile:', error)
    return null
  }
}

export default async function ProfilePage({ params }: { params: { id: string } }) {
  const profile = await getProfile(params.id)

  if (!profile) {
    notFound()
  }

  return (
    <Container maxW="container.lg" py={8}>
      <VStack spacing={8} align="stretch">
        <HStack spacing={6}>
          <Avatar
            size="2xl"
            name={profile.name}
            src={profile.profilePicture || undefined}
          />
          <Box>
            <Heading size="xl">{profile.name}</Heading>
            <Text fontSize="lg" color="gray.600">{profile.occupation}</Text>
            {profile.email && (
              <Text color="blue.500" mt={2}>
                {profile.email}
              </Text>
            )}
            {profile.phoneNumber && (
              <Text color="gray.600" mt={1}>
                {profile.phoneNumber}
              </Text>
            )}
          </Box>
        </HStack>

        <Divider />

        <Box>
          <Heading size="md" mb={4}>Tags</Heading>
          <Wrap>
            {profile.tags.map((tag: any) => (
              <WrapItem key={tag.id}>
                <Tag size="lg" colorScheme="blue" borderRadius="full">
                  {tag.name}
                </Tag>
              </WrapItem>
            ))}
          </Wrap>
        </Box>

        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
          <Card>
            <CardBody>
              <Heading size="md" mb={4}>Skills</Heading>
              <Wrap>
                {profile.skills.map((skill: any) => (
                  <WrapItem key={skill.id}>
                    <Tag colorScheme="green">{skill.name}</Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Heading size="md" mb={4}>Interests</Heading>
              <Wrap>
                {profile.interests.map((interest: any) => (
                  <WrapItem key={interest.id}>
                    <Tag colorScheme="purple">{interest.name}</Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </CardBody>
          </Card>
        </SimpleGrid>

        <Box>
          <Heading size="md" mb={4}>Accomplishments</Heading>
          <VStack spacing={4} align="stretch">
            {profile.accomplishments.map((accomplishment: any) => (
              <Card key={accomplishment.id}>
                <CardBody>
                  <Heading size="sm" mb={2}>
                    {accomplishment.title}
                  </Heading>
                  <Text>{accomplishment.description}</Text>
                </CardBody>
              </Card>
            ))}
          </VStack>
        </Box>

        {profile.locations.length > 0 && (
          <Box>
            <Heading size="md" mb={4}>Locations</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
              {profile.locations.map((location: any) => (
                <Card key={location.id}>
                  <CardBody>
                    <Text fontWeight="bold">{location.name}</Text>
                    <Text color="gray.600">
                      Lat: {location.latitude}, Lng: {location.longitude}
                    </Text>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </VStack>
    </Container>
  )
} 