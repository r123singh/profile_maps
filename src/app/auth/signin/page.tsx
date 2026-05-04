'use client'

import { signIn } from 'next-auth/react'
import {
  Box,
  Button,
  Container,
  Heading,
  Text,
  VStack,
  useToast,
} from '@chakra-ui/react'
import { FcGoogle } from 'react-icons/fc'

export default function SignIn() {
  const toast = useToast()

  const handleGoogleSignIn = async () => {
    try {
      await signIn('google', { callbackUrl: '/' })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to sign in. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    }
  }

  return (
    <Container maxW="container.sm" py={10}>
      <VStack spacing={8}>
        <Heading>Welcome to Profile Maps</Heading>
        <Text>Sign in to manage profiles and view locations</Text>
        <Box w="full" maxW="md" p={8} borderWidth={1} borderRadius="lg">
          <Button
            w="full"
            size="lg"
            leftIcon={<FcGoogle />}
            onClick={handleGoogleSignIn}
          >
            Sign in with Google
          </Button>
        </Box>
      </VStack>
    </Container>
  )
} 