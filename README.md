# Splitmine MVP Platform

A Splitwise-like expense splitting platform built with Next.js, MongoDB, Firebase Authentication, and shadcn/Tailwind.

## Features

- **Authentication**: Google Sign-In, Phone OTP, and Email/Password authentication via Firebase
- **Name Tag System**: Unique user identifiers (e.g., `john#1234`) for easy user discovery
- **Group Management**: Create and manage expense groups
- **Expense Tracking**: Add expenses with flexible splitting options
- **Debt Simplification**: Automatic debt minimization algorithm
- **Invitations**: Invite users to groups by name tag
- **Activity Feed**: Track all group activities
- **Real-time Notifications**: Get notified about expenses, settlements, and invitations

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Database**: MongoDB with Mongoose
- **Authentication**: Firebase (Admin SDK + Client SDK)
- **UI**: React, Tailwind CSS, shadcn/ui
- **State Management**: React Query (@tanstack/react-query)
- **Real-time**: Socket.io (Phase 6)

## Prerequisites

- Node.js 18+ and npm
- MongoDB instance (local or cloud)
- Firebase project with Authentication enabled

## Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Authentication with Google, Phone, and Email/Password providers
3. Download your Firebase service account key
4. Create `firebase-service-account.json` in the project root with the following structure:

```json
{
	"type": "service_account",
	"project_id": "your-project-id",
	"private_key_id": "...",
	"private_key": "...",
	"client_email": "...",
	"apiKey": "your-api-key",
	"authDomain": "your-project.firebaseapp.com",
	"storageBucket": "your-project.appspot.com",
	"messagingSenderId": "...",
	"appId": "..."
}
```

**Note**: The file should contain both Admin SDK credentials (for server-side) and Client SDK config (for browser). The `apiKey`, `authDomain`, etc. can be found in your Firebase project settings.

### 3. Environment Variables

Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/splitmine
```

For production, use your MongoDB Atlas connection string or other MongoDB instance.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
splitmine/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Authentication routes
│   │   ├── (dashboard)/       # Protected routes
│   │   └── api/               # API routes
│   ├── components/            # React components (Atomic Design)
│   │   ├── atoms/            # Basic building blocks
│   │   ├── molecules/        # Simple combinations
│   │   ├── organisms/        # Complex components
│   │   ├── templates/        # Page layouts
│   │   └── ui/               # shadcn base components
│   └── lib/
│       ├── db/               # MongoDB models & connection
│       ├── repos/            # Repository layer
│       ├── auth/             # Firebase authentication
│       ├── algorithms/       # Business logic (debt simplification)
│       └── utils/            # Helper functions
├── middleware.ts             # Next.js middleware
└── types/                    # TypeScript types
```

## Architecture

### Data Flow

```
Components → API Routes → Repositories → DB Models → MongoDB
```

- **Components**: Never call database directly, only API routes
- **API Routes**: Never call database directly, only repositories
- **Repositories**: Only layer that interacts with DB models

### Authentication Flow

1. User authenticates with Firebase Client SDK
2. Client receives Firebase ID token
3. Client sends token to `/api/auth/login` or `/api/auth/register`
4. Server verifies token with Firebase Admin SDK
5. Server creates/updates user in MongoDB
6. Server sets session cookie
7. Middleware verifies session on protected routes

### Name Tag System

After login, users must create a name tag (e.g., `john#1234`):

- User provides the name part (3-20 alphanumeric characters)
- System generates a unique 4-digit number
- Format: `{nameTagName}#{nameTagNumber}`
- Name tags are used for user discovery and group invitations

## API Endpoints

### Authentication

- `POST /api/auth/login` - Login with Firebase ID token
- `POST /api/auth/register` - Register new user
- `GET /api/auth/session` - Get current session
- `POST /api/auth/logout` - Logout

### Users

- `POST /api/users/name-tag` - Create/update name tag
- `GET /api/users/search?q={query}` - Search users by name tag

### Groups

- `GET /api/groups` - Get user's groups
- `POST /api/groups` - Create group
- `GET /api/groups/[groupId]` - Get group details
- `PATCH /api/groups/[groupId]` - Update group
- `DELETE /api/groups/[groupId]` - Delete group
- `POST /api/groups/[groupId]/invite` - Invite user by name tag

### Invitations

- `GET /api/invitations` - Get user's invitations
- `POST /api/invitations/[invitationId]/accept` - Accept invitation
- `POST /api/invitations/[invitationId]/decline` - Decline invitation

### Expenses

- `GET /api/expenses?groupId={id}` - Get group expenses
- `POST /api/expenses` - Create expense

### Debts

- `GET /api/debts?groupId={id}` - Get simplified debts for group

### Notifications

- `GET /api/notifications` - Get user's notifications
- `POST /api/notifications` - Mark all as read
- `POST /api/notifications/[id]/read` - Mark notification as read

## Development

### Running in Development

```bash
npm run dev
```

### Building for Production

```bash
npm run build
npm start
```

## Implementation Status

- ✅ Phase 1: Project Setup & Authentication
- ✅ Phase 2: Core Data Models & Repository Layer
- ✅ Phase 3: Debt Simplification Algorithm
- 🚧 Phase 4: User Interface - Groups & Expenses (In Progress)
- ⏳ Phase 5: Debt Management & Activity Feed
- ⏳ Phase 6: Real-time Notifications

## License

MIT
