'use client'

import { useState } from 'react'
import {
  Box,
  Button,
  ButtonGroup,
  Input,
  VStack,
  useToast,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Text,
} from '@chakra-ui/react'

interface BatchOperationsProps {
  selectedProfiles: string[]
  onOperationComplete: () => void
}

export function BatchOperations({ selectedProfiles, onOperationComplete }: BatchOperationsProps) {
  const [tagInput, setTagInput] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const toast = useToast()

  const handleAddTag = () => {
    if (tagInput.trim() && !selectedTags.includes(tagInput.trim())) {
      setSelectedTags([...selectedTags, tagInput.trim()])
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTag()
    }
  }

  const handleOperation = async (operation: 'addTags' | 'removeTags') => {
    if (selectedTags.length === 0) {
      toast({
        title: 'No tags selected',
        description: 'Please add at least one tag to perform the operation.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      })
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/profiles/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          operation,
          profileIds: selectedProfiles,
          tags: selectedTags,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to perform batch operation')
      }

      toast({
        title: 'Success',
        description: `Tags ${operation === 'addTags' ? 'added to' : 'removed from'} selected profiles.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      })

      setSelectedTags([])
      onOperationComplete()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to perform batch operation.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Box p={4} borderWidth={1} borderRadius="md">
      <VStack spacing={4} align="stretch">
        <Text fontWeight="bold">
          Selected Profiles: {selectedProfiles.length}
        </Text>

        <Box>
          <Input
            placeholder="Enter tag..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleKeyPress}
            mb={2}
          />
          <Button
            colorScheme="blue"
            size="sm"
            onClick={handleAddTag}
            isDisabled={!tagInput.trim()}
          >
            Add Tag
          </Button>
        </Box>

        <Wrap spacing={2}>
          {selectedTags.map((tag) => (
            <WrapItem key={tag}>
              <Tag size="md" borderRadius="full" variant="solid" colorScheme="blue">
                <TagLabel>{tag}</TagLabel>
                <TagCloseButton onClick={() => handleRemoveTag(tag)} />
              </Tag>
            </WrapItem>
          ))}
        </Wrap>

        <ButtonGroup spacing={4}>
          <Button
            colorScheme="green"
            onClick={() => handleOperation('addTags')}
            isLoading={isLoading}
            isDisabled={selectedTags.length === 0 || selectedProfiles.length === 0}
          >
            Add Tags to Profiles
          </Button>
          <Button
            colorScheme="red"
            onClick={() => handleOperation('removeTags')}
            isLoading={isLoading}
            isDisabled={selectedTags.length === 0 || selectedProfiles.length === 0}
          >
            Remove Tags from Profiles
          </Button>
        </ButtonGroup>
      </VStack>
    </Box>
  )
} 