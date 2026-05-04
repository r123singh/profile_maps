'use client'

import { Box, Flex } from '@chakra-ui/react'
import { Sidebar } from '@/components/Sidebar'
import { Map } from '@/components/Map'

export default function Home() {
  return (
    <Flex h="100vh">
      <Sidebar />
      <Box flex="1">
        <Map />
      </Box>
    </Flex>
  )
} 