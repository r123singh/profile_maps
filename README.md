# Profile Maps

A web application that allows you to create profiles for people and view them on Google Maps.

## Features

- Create and manage detailed profiles with various information types
- AI-powered profile content generation using Qwen AI
- View profile locations on an interactive map
- Search and filter profiles
- Add multimedia content to profiles
- Tag-based organization
- Integration with Google Maps
- Secure authentication with Google Sign-In

## Tech Stack

- Next.js 14 with TypeScript
- Chakra UI for the user interface
- PostgreSQL database with Prisma ORM
- Google Maps API for location visualization
- Qwen AI models for generative features
- NextAuth.js for authentication
- React Icons for beautiful icons

## Prerequisites

- Node.js 18 or later
- PostgreSQL database
- Google Maps API key
- Google OAuth credentials
- Qwen AI API key

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd profile-maps
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
- Copy `.env.local.example` to `.env.local`
- Update the following variables:
  - `DATABASE_URL`: Your PostgreSQL connection string
  - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: Your Google Maps API key
  - `NEXTAUTH_URL`: Your application URL (http://localhost:3000 for development)
  - `NEXTAUTH_SECRET`: A random string for session encryption
  - `GOOGLE_CLIENT_ID`: Your Google OAuth client ID
  - `GOOGLE_CLIENT_SECRET`: Your Google OAuth client secret
  - `QWEN_API_KEY`: Your Qwen AI API key

4. Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Authentication Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable the Google Maps JavaScript API and create API credentials
4. Configure the OAuth consent screen
5. Create OAuth 2.0 credentials (Web application type)
6. Add authorized redirect URIs:
   - http://localhost:3000/api/auth/callback/google (development)
   - https://your-domain.com/api/auth/callback/google (production)

## Database Schema

The application uses a PostgreSQL database with the following main models:
- Profile: Core user profile information
- Tag: Profile categorization
- Location: Geographic coordinates
- Various related models for multimedia content and additional information

## AI Integration

The application uses Qwen AI for generating profile content:
1. Sign up for a Qwen AI account
2. Get your API key from the dashboard
3. Add the API key to your environment variables

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 