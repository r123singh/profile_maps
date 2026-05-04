'use client'

import { useState, useEffect, ChangeEvent, FormEvent } from 'react'
import {
  Box,
  VStack,
  Button,
  Input,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  FormControl,
  FormLabel,
  useToast,
  InputGroup,
  InputLeftElement,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Icon,
  Text,
  Image,
} from '@chakra-ui/react'
import { FiSearch, FiUpload } from 'react-icons/fi'
import { generateProfileContent } from '@/services/ai'
import { uploadFile } from '@/services/upload'
import debounce from 'lodash/debounce'
import { BatchOperations } from './BatchOperations'

interface ProfileFormData {
  name: string
  email: string
  phoneNumber: string
  occupation: string
  profilePicture?: string
}

interface SearchResult {
  id: string
  name: string
  email?: string
  phoneNumber?: string
  tags: Array<{ id: string; name: string }>
}

export function Sidebar() {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    email: '',
    phoneNumber: '',
    occupation: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const toast = useToast()
  const [selectedProfiles, setSelectedProfiles] = useState<string[]>([])
  const [ws, setWs] = useState<WebSocket | null>(null)

  const handleSearch = debounce(async (query: string, tags: string[]) => {
    try {
      const params = new URLSearchParams({
        q: query,
        tags: tags.join(','),
      })
      const response = await fetch(`/api/profiles/search?${params}`)
      if (!response.ok) throw new Error('Failed to search profiles')
      const data = await response.json()
      setSearchResults(data.profiles)
    } catch (error) {
      console.error('Error searching profiles:', error)
      toast({
        title: 'Error',
        description: 'Failed to search profiles',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    }
  }, 300)

  useEffect(() => {
    handleSearch(searchQuery, selectedTags)
  }, [searchQuery, selectedTags])

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:3001')
    
    socket.onopen = () => {
      console.log('WebSocket connected')
      setWs(socket)
    }

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'PROFILES_UPDATED') {
          // Refresh search results
          handleSearch(searchQuery, selectedTags)
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
      }
    }

    socket.onclose = () => {
      console.log('WebSocket disconnected')
      setWs(null)
    }

    return () => {
      socket.close()
    }
  }, [])

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleTagSelect = (tag: string) => {
    setSelectedTags(prev => [...prev, tag])
  }

  const handleTagRemove = (tag: string) => {
    setSelectedTags(prev => prev.filter(t => t !== tag))
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return

    setIsUploading(true)
    try {
      const file = e.target.files[0]
      const url = await uploadFile(file, 'profile-pictures')
      setFormData(prev => ({ ...prev, profilePicture: url }))
      toast({
        title: 'Success',
        description: 'Profile picture uploaded successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to upload profile picture',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const generatedContent = await generateProfileContent({
        name: formData.name,
        occupation: formData.occupation,
      })

      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          tags: generatedContent.tags,
          interests: generatedContent.interests.map(interest => ({
            name: interest,
          })),
          skills: generatedContent.skills.map(skill => ({
            name: skill,
          })),
          accomplishments: generatedContent.accomplishments.map(accomplishment => ({
            title: accomplishment.title,
            description: accomplishment.description,
          })),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create profile')
      }

      toast({
        title: 'Profile created.',
        description: 'The profile has been successfully created with AI-generated content.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      })

      onClose()
      setFormData({
        name: '',
        email: '',
        phoneNumber: '',
        occupation: '',
      })
      handleSearch(searchQuery, selectedTags)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create profile. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleProfileSelect = (profileId: string) => {
    setSelectedProfiles(prev =>
      prev.includes(profileId)
        ? prev.filter(id => id !== profileId)
        : [...prev, profileId]
    )
  }

  return (
    <Box w="300px" h="100%" bg="gray.50" p={4} borderRight="1px" borderColor="gray.200">
      <VStack spacing={4}>
        <InputGroup>
          <InputLeftElement pointerEvents="none">
            <Icon as={FiSearch} color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder="Search profiles..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </InputGroup>

        <Wrap spacing={2}>
          {selectedTags.map(tag => (
            <WrapItem key={tag}>
              <Tag size="md" borderRadius="full" variant="solid" colorScheme="blue">
                <TagLabel>{tag}</TagLabel>
                <TagCloseButton onClick={() => handleTagRemove(tag)} />
              </Tag>
            </WrapItem>
          ))}
        </Wrap>

        <Button colorScheme="blue" w="full" onClick={onOpen}>
          Add New Profile
        </Button>

        {searchResults.length > 0 ? (
          <VStack spacing={3} align="stretch" w="full">
            {searchResults.map(profile => (
              <Box
                key={profile.id}
                p={3}
                bg={selectedProfiles.includes(profile.id) ? 'blue.50' : 'white'}
                borderRadius="md"
                shadow="sm"
                cursor="pointer"
                onClick={() => handleProfileSelect(profile.id)}
                _hover={{ bg: 'gray.50' }}
              >
                <Text fontWeight="bold">{profile.name}</Text>
                {profile.email && <Text fontSize="sm">{profile.email}</Text>}
                <Wrap mt={2}>
                  {profile.tags.map(tag => (
                    <WrapItem key={tag.id}>
                      <Tag size="sm" colorScheme="blue" variant="subtle">
                        {tag.name}
                      </Tag>
                    </WrapItem>
                  ))}
                </Wrap>
              </Box>
            ))}
          </VStack>
        ) : (
          <Text color="gray.500">No profiles found</Text>
        )}

        {selectedProfiles.length > 0 && (
          <BatchOperations
            selectedProfiles={selectedProfiles}
            onOperationComplete={() => {
              setSelectedProfiles([])
              handleSearch(searchQuery, selectedTags)
            }}
          />
        )}
      </VStack>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Profile</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <form onSubmit={handleSubmit}>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Profile Picture</FormLabel>
                  {formData.profilePicture ? (
                    <Box position="relative">
                      <Image
                        src={formData.profilePicture}
                        alt="Profile"
                        boxSize="100px"
                        objectFit="cover"
                        borderRadius="full"
                      />
                      <Button
                        size="sm"
                        position="absolute"
                        bottom="0"
                        right="0"
                        onClick={() => setFormData(prev => ({ ...prev, profilePicture: undefined }))}
                      >
                        Remove
                      </Button>
                    </Box>
                  ) : (
                    <Button
                      as="label"
                      leftIcon={<Icon as={FiUpload} />}
                      cursor="pointer"
                      isLoading={isUploading}
                    >
                      Upload Picture
                      <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleFileUpload}
                        disabled={isUploading}
                      />
                    </Button>
                  )}
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Name</FormLabel>
                  <Input
                    name="name"
                    placeholder="Full name"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Email</FormLabel>
                  <Input
                    name="email"
                    placeholder="Email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Phone</FormLabel>
                  <Input
                    name="phoneNumber"
                    placeholder="Phone number"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Occupation</FormLabel>
                  <Input
                    name="occupation"
                    placeholder="Current occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                  />
                </FormControl>

                <Button
                  colorScheme="blue"
                  w="full"
                  type="submit"
                  isLoading={isLoading}
                >
                  Save
                </Button>
              </VStack>
            </form>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  )
} 