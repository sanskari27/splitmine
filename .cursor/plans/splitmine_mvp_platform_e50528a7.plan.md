---
name: Splitmine MVP Platform
overview: Build a Splitwise-like expense splitting platform using Next.js, MongoDB, Firebase Authentication, and shadcn/Tailwind. MVP includes core expense tracking, group management, flexible splitting, debt simplification, real-time notifications, and offline mode support.
todos: []
---

# Splitmine MVP Implementation Plan

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Next.js App Router                    │
├─────────────────────────────────────────────────────────┤
│  Frontend (React + shadcn/Tailwind)                     │
│  - Responsive UI (Web + Mobile)                         │
│  - Offline Support (Service Worker + IndexedDB)         │
│  - Real-time Updates (WebSocket/SSE)                    │
│  - Components call API Routes (never DB directly)       │
├─────────────────────────────────────────────────────────┤
│  Backend (Next.js API Routes)                           │
│  - Firebase Authentication (Google, Phone OTP, Email) │
│  - Custom Auth API Routes (/api/auth/...)              │
│  - Expense Management API                               │
│  - Debt Simplification Algorithm                        │
│  - Real-time Notification Service                       │
│  - API Routes call Repositories (never DB directly)    │
├─────────────────────────────────────────────────────────┤
│  Repository Layer (lib/repos)                           │
│  - User Repository (user.repo.ts)                       │
│  - Group Repository (group.repo.ts)                     │
│  - Expense Repository (expense.repo.ts)                 │
│  - Settlement Repository (settlement.repo.ts)          │
│  - Invitation Repository (invitation.repo.ts)          │
│  - Activity Repository (activity.repo.ts)               │
│  - Notification Repository (notification.repo.ts)      │
│  - Repositories call DB Models                          │
├─────────────────────────────────────────────────────────┤
│  Database (MongoDB)                                      │
│  - Users, Groups, Expenses, Settlements                 │
│  - Invitations, Activity Feed, Notifications           │
└─────────────────────────────────────────────────────────┘
```

## Project Structure

```
splitmine/
├── app/                          # Next.js App Router
│   ├── (auth)/                  # Auth routes
│   │   ├── login/
│   │   ├── register/
│   │   └── verify/
│   ├── (dashboard)/             # Protected routes
│   │   ├── dashboard/
│   │   ├── groups/
│   │   │   ├── page.tsx         # Groups list
│   │   │   └── [groupId]/
│   │   │       └── page.tsx     # Group detail (with invite)
│   │   ├── invitations/
│   │   │   └── page.tsx         # Invitations list
│   │   ├── expenses/
│   │   └── activity/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── verify/
│   │   │   ├── session/
│   │   │   └── logout/
│   │   ├── groups/
│   │   ├── expenses/
│   │   ├── debts/
│   │   └── notifications/
│   └── layout.tsx
├── components/                   # Atomic Design Structure
│   ├── atoms/                   # Basic building blocks
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Avatar/
│   │   ├── Badge/
│   │   ├── Icon/
│   │   └── Text/
│   ├── molecules/               # Simple component combinations
│   │   ├── FormField/
│   │   ├── SearchBar/
│   │   ├── UserCard/
│   │   ├── AmountDisplay/
│   │   ├── DatePicker/
│   │   └── CurrencySelector/
│   ├── organisms/               # Complex UI components
│   │   ├── ExpenseForm/
│   │   ├── ExpenseList/
│   │   ├── GroupCard/
│   │   ├── DebtVisualization/
│   │   ├── ActivityFeed/
│   │   ├── Navigation/
│   │   └── NotificationPanel/
│   ├── templates/               # Page-level layouts
│   │   ├── AuthLayout/
│   │   ├── DashboardLayout/
│   │   ├── GroupLayout/
│   │   └── ExpenseLayout/
│   └── ui/                      # shadcn base components
├── lib/
│   ├── db/                      # MongoDB models & utilities
│   │   ├── connect.ts
│   │   └── models/              # Mongoose schemas
│   ├── repos/                   # Repository layer (data access)
│   │   ├── user.repo.ts
│   │   ├── group.repo.ts
│   │   ├── expense.repo.ts
│   │   ├── settlement.repo.ts
│   │   ├── invitation.repo.ts
│   │   ├── activity.repo.ts
│   │   └── notification.repo.ts
│   ├── auth/                    # Firebase Authentication utilities
│   ├── algorithms/              # Debt simplification
│   ├── utils/                   # Helper functions
│   │   └── name-tag.ts         # Name tag validation utilities
│   └── hooks/                   # Custom React hooks
│       └── useNameTag.ts       # Hook for name tag check and creation
├── public/
└── types/                       # TypeScript types
```

## Database Schema (MongoDB)

### Collections:

- **users**: User profiles, preferences, name tag (synced with Firebase Auth)
  - nameTag: String (format: `<user_designed_name>#<system_generated_number>`)
  - nameTagName: String (user-designed name part)
  - nameTagNumber: Number (system-generated number part)
- **groups**: Group info, members, settings
- **expenses**: Expense details, splits, category
- **settlements**: Payment records between users
- **invitations**: Group invitations (inviter, invitee, group, status)
- **activities**: Activity feed entries
- **notifications**: User notifications

## Implementation Phases

### Phase 1: Project Setup & Authentication

- Initialize Next.js 14+ with TypeScript (stable versions only)
- Install and configure all dependencies (stable versions only)
- Configure Tailwind CSS and shadcn/ui
- Set up MongoDB connection and models
- Configure Firebase Admin SDK (initialize from JSON file)
- Set up Firebase client SDK (initialize from same JSON file)
- Create custom API routes for authentication (/api/auth/login, /api/auth/register, etc.)
- Implement Firebase Auth for Google Sign-In, Phone OTP, and Email OTP
- Create session management middleware for protected routes
- Create responsive auth pages (login, register, verify)
- Implement name tag system (user-designed name + system-generated number)
- Create name tag popup/modal (non-closable until name tag is set)
- Add name tag check after login

### Phase 2: Core Data Models & Repository Layer

- Define MongoDB schemas (User, Group, Expense, Settlement, Invitation, Activity, Notification)
- Create repository layer (lib/repos/*.repo.ts) for each model
- Implement repository functions for all database operations
- Create API routes that use repositories (no direct DB calls)
- Implement data validation with Zod
- Set up API error handling
- Implement name tag search functionality

### Phase 3: Debt Simplification Algorithm

- Implement minimum payment algorithm (graph-based approach)
- Create API endpoint for debt calculation
- Optimize for groups with multiple expenses

### Phase 4: User Interface - Groups & Expenses

- Build atomic components (atoms, molecules)
- Create organism components (forms, lists, cards)
- Build template layouts for different page types
- Implement screens using templates and organisms
- Dashboard layout with navigation
- Group creation and management UI
- Group invitation system (invite by name tag)
- Invitation management UI (accept/decline)
- Expense creation form with flexible splitting options
- Expense list and detail views
- Responsive design for mobile

### Phase 5: Debt Management & Activity Feed

- Debt visualization (who owes whom)
- Settlement tracking UI
- Activity feed component
- Real-time activity updates

### Phase 6: Real-time Notifications

- WebSocket/SSE setup for real-time updates
- Notification system for expense additions, settlements, group invitations
- Notification UI component
- Mark as read functionality
- Invitation notifications (when user receives group invitation)

### Phase 7: Offline Mode

- Service Worker setup
- IndexedDB for offline storage
- Sync mechanism when back online
- Conflict resolution strategy

## Key Files to Create

### Configuration

- `package.json` - Dependencies (all stable versions - Next.js, MongoDB, Firebase Admin & Client SDKs, shadcn)
- `tailwind.config.ts` - Tailwind configuration
- `next.config.js` - Next.js configuration
- `middleware.ts` - Route protection middleware (verifies Firebase tokens)
- `.env.example` - Environment variables template
- `.gitignore` - Include firebase-service-account.json

### Authentication

- `lib/auth/firebase.ts` - Firebase initialization (loads from JSON file for both Admin & Client SDKs)
- `lib/auth/middleware.ts` - Session verification middleware for protected routes
- `lib/auth/utils.ts` - Auth utility functions (verify token, get user, etc.)
- `components/organisms/AuthForm/AuthForm.tsx` - Authentication form organism
- `app/api/auth/login/route.ts` - Login endpoint
- `app/api/auth/register/route.ts` - Registration endpoint
- `app/api/auth/verify/route.ts` - OTP verification endpoint
- `app/api/auth/session/route.ts` - Get current session
- `app/api/auth/logout/route.ts` - Logout endpoint
- `app/api/users/name-tag/route.ts` - Create/update name tag endpoint
- `firebase-service-account.json` - Complete Firebase configuration (Admin + Client config, gitignored)

### Database

- `lib/db/connect.ts` - MongoDB connection
- `lib/db/models/User.ts` - User Mongoose schema (includes nameTag, nameTagName, nameTagNumber fields)
- `lib/db/models/Group.ts` - Group Mongoose schema
- `lib/db/models/Expense.ts` - Expense Mongoose schema
- `lib/db/models/Settlement.ts` - Settlement Mongoose schema
- `lib/db/models/Invitation.ts` - Invitation Mongoose schema
- `lib/db/models/Activity.ts` - Activity Mongoose schema
- `lib/db/models/Notification.ts` - Notification Mongoose schema

### Repository Layer

- `lib/repos/user.repo.ts` - User repository (all user queries, including name tag operations)
- `lib/repos/group.repo.ts` - Group repository (all group queries)
- `lib/repos/expense.repo.ts` - Expense repository (all expense queries)
- `lib/repos/settlement.repo.ts` - Settlement repository (all settlement queries)
- `lib/repos/invitation.repo.ts` - Invitation repository (all invitation queries)
- `lib/repos/activity.repo.ts` - Activity repository (all activity queries)
- `lib/repos/notification.repo.ts` - Notification repository (all notification queries)

### Algorithms

- `lib/algorithms/debt-simplification.ts` - Debt minimization algorithm

### API Routes

API routes use repositories, never call DB directly:

- `app/api/groups/route.ts` - Group CRUD (uses group.repo.ts)
- `app/api/groups/[groupId]/invite/route.ts` - Invite user to group by name tag
- `app/api/invitations/route.ts` - Get user's invitations
- `app/api/invitations/[invitationId]/accept/route.ts` - Accept invitation
- `app/api/invitations/[invitationId]/decline/route.ts` - Decline invitation
- `app/api/users/search/route.ts` - Search users by name tag
- `app/api/expenses/route.ts` - Expense CRUD (uses expense.repo.ts)
- `app/api/debts/route.ts` - Debt calculation (uses expense.repo.ts, settlement.repo.ts)
- `app/api/notifications/route.ts` - Notification management (uses notification.repo.ts)

### UI Components (Atomic Design)

#### Atoms (Basic building blocks)

- `components/atoms/Button/Button.tsx` - Reusable button component
- `components/atoms/Input/Input.tsx` - Input field component
- `components/atoms/Avatar/Avatar.tsx` - User avatar display
- `components/atoms/Badge/Badge.tsx` - Badge/status indicator
- `components/atoms/Icon/Icon.tsx` - Icon component
- `components/atoms/Text/Text.tsx` - Typography component

#### Molecules (Simple combinations)

- `components/molecules/FormField/FormField.tsx` - Label + Input combination
- `components/molecules/SearchBar/SearchBar.tsx` - Search input with icon
- `components/molecules/NameTagSearch/NameTagSearch.tsx` - Search users by name tag
- `components/molecules/InvitationCard/InvitationCard.tsx` - Invitation card (group name, inviter, actions)
- `components/molecules/UserCard/UserCard.tsx` - User info card (Avatar + Name Tag)
- `components/molecules/AmountDisplay/AmountDisplay.tsx` - Currency formatted amount
- `components/molecules/DatePicker/DatePicker.tsx` - Date selection component
- `components/molecules/CurrencySelector/CurrencySelector.tsx` - Currency dropdown

#### Organisms (Complex components)

- `components/organisms/ExpenseForm/ExpenseForm.tsx` - Complete expense creation form
- `components/organisms/ExpenseList/ExpenseList.tsx` - List of expenses with filters
- `components/organisms/GroupCard/GroupCard.tsx` - Group display card with members
- `components/organisms/InviteUserModal/InviteUserModal.tsx` - Modal for inviting users by name tag
- `components/organisms/InvitationList/InvitationList.tsx` - List of pending invitations
- `components/organisms/DebtVisualization/DebtVisualization.tsx` - Debt graph/visualization
- `components/organisms/ActivityFeed/ActivityFeed.tsx` - Activity timeline feed
- `components/organisms/Navigation/Navigation.tsx` - Main navigation component
- `components/organisms/NotificationPanel/NotificationPanel.tsx` - Notification dropdown/panel
- `components/organisms/NameTagModal/NameTagModal.tsx` - Non-closable modal for name tag creation

#### Templates (Page layouts)

- `components/templates/AuthLayout/AuthLayout.tsx` - Authentication page layout
- `components/templates/DashboardLayout/DashboardLayout.tsx` - Dashboard page layout
- `components/templates/GroupLayout/GroupLayout.tsx` - Group detail page layout
- `components/templates/ExpenseLayout/ExpenseLayout.tsx` - Expense detail page layout

### Pages/Screens

Pages (screens) utilize templates and organisms:

- `app/(dashboard)/dashboard/page.tsx` - Main dashboard (uses DashboardLayout template, includes name tag check)
- `app/(dashboard)/groups/page.tsx` - Groups page (uses GroupLayout template)
- `app/(dashboard)/groups/[groupId]/page.tsx` - Group detail page (with invite button)
- `app/(dashboard)/invitations/page.tsx` - Invitations page (list of pending invitations)
- `app/(dashboard)/expenses/page.tsx` - Expenses page (uses ExpenseLayout template)
- `app/(auth)/login/page.tsx` - Login screen (uses AuthLayout template)
- `app/(auth)/register/page.tsx` - Register screen (uses AuthLayout template)

## Technical Decisions

1. **Stable Package Versions**: Only use stable, production-ready package versions (no beta/alpha/rc)
2. **Next.js App Router**: Use App Router for better performance and modern React features
3. **MongoDB with Mongoose**: For schema validation and easier querying
4. **Repository Pattern**: All database access through repository layer - no direct DB calls in components or API routes
5. **Firebase Authentication**: Primary auth system handling Google Sign-In, Phone OTP, and Email OTP
6. **Firebase Admin SDK**: Server-side verification and user management (initialized from JSON)
7. **Firebase Client SDK**: Client-side authentication flows (initialized from JSON)
8. **Custom Auth API Routes**: All authentication handled at `/api/auth/*` endpoints
9. **JWT Tokens**: Firebase ID tokens used for session management
10. **Zod**: For runtime validation of API inputs
11. **WebSockets (Socket.io)**: For real-time notifications
12. **Workbox**: For service worker and offline support
13. **IndexedDB (via Dexie.js)**: For offline data storage

## Package Management

### Version Strategy

**Use stable versions only** - No beta, alpha, or release candidate versions:

- All packages must be stable releases (no `-beta`, `-alpha`, `-rc`, `-next` suffixes)
- Use latest stable versions from npm registry
- Lock versions in `package-lock.json` (or `yarn.lock`/`pnpm-lock.yaml`)
- Pin major versions to avoid breaking changes

### Core Dependencies (Stable Versions)

```json
{
  "dependencies": {
    "next": "^14.2.0",                    // Latest stable Next.js 14
    "react": "^18.3.0",                   // Latest stable React 18
    "react-dom": "^18.3.0",
    "typescript": "^5.4.0",               // Latest stable TypeScript 5
    "mongoose": "^8.3.0",                 // Latest stable Mongoose 8
    "firebase": "^10.12.0",               // Latest stable Firebase Client SDK
    "firebase-admin": "^12.3.0",          // Latest stable Firebase Admin SDK
    "zod": "^3.23.0",                     // Latest stable Zod 3
    "socket.io": "^4.7.0",                // Latest stable Socket.io 4
    "socket.io-client": "^4.7.0",
    "dexie": "^3.2.4",                    // Latest stable Dexie 3
    "workbox-window": "^7.0.0",           // Latest stable Workbox 7
    "@tanstack/react-query": "^5.28.0"    // Latest stable React Query 5
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "tailwindcss": "^3.4.0",              // Latest stable Tailwind 3
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.57.0",
    "eslint-config-next": "^14.2.0"
  }
}
```

### Package Installation Guidelines

1. **Check stability**: Before installing, verify package is stable (not pre-release)
2. **Version pinning**: Use exact versions or caret (^) for minor/patch updates only
3. **Security**: Regularly run `npm audit` and update vulnerable packages
4. **Testing**: Test thoroughly after package updates
5. **Documentation**: Document any package-specific configurations

### shadcn/ui Components

- Use stable shadcn/ui components via `npx shadcn@latest add [component]`
- Components are installed as stable, version-controlled code (not npm packages)
- Each component is copied into the project for full control

## Data Flow Architecture

### Strict Layering

```
Components (UI Layer)
  ↓ (calls)
API Routes (/api/*)
  ↓ (calls)
Repositories (lib/repos/*.repo.ts)
  ↓ (calls)
DB Models (lib/db/models/*.ts)
  ↓ (queries)
MongoDB
```

### Rules

1. **Components**: Never call database directly. Only call API routes.
2. **API Routes**: Never call database directly. Only call repository functions.
3. **Repositories**: Only layer that interacts with DB models.
4. **DB Models**: Mongoose schemas - only used by repositories.

### Example Flow

**Component** → **API Route** → **Repository** → **DB Model** → **MongoDB**

Example: Getting active users

- Component: `fetch('/api/users?active=true')`
- API Route: `app/api/users/route.ts` calls `getActiveUsers()` from `user.repo.ts`
- Repository: `lib/repos/user.repo.ts` calls `UserModel.find({ isActive: true })`
- DB Model: `lib/db/models/User.ts` (Mongoose schema)
- MongoDB: Database query executed

## Environment Variables Needed

```
MONGODB_URI=
```

Note: Firebase configuration will be loaded directly from `firebase-service-account.json` file - no Firebase environment variables needed.

## Authentication Architecture

### Firebase as Primary Auth System

Firebase Authentication handles all authentication methods:

- **Google Sign-In**: Native Firebase Google provider
- **Phone OTP**: Firebase Phone Authentication (sends OTP via Firebase)
- **Email OTP**: Firebase Email/Password with email verification links

### Custom API Routes

All authentication is managed through custom API routes at `/api/auth/*`:

- `/api/auth/login` - Handle login (Google, Phone, Email)
- `/api/auth/register` - Handle user registration
- `/api/auth/verify` - Verify OTP codes (Phone/Email)
- `/api/auth/session` - Get current user session
- `/api/auth/logout` - Handle logout

### Authentication Flow

1. **Client-side**: User authenticates using Firebase Client SDK
2. **Firebase**: Verifies credentials and returns Firebase ID token
3. **API Route**: Client sends ID token to `/api/auth/login` or `/api/auth/register`
4. **Server**: Verifies token with Firebase Admin SDK, creates session cookie
5. **Protected Routes**: Middleware verifies session cookie on each request

### Session Management

- Firebase ID tokens stored in HTTP-only cookies
- Custom middleware verifies tokens on protected routes
- Tokens refreshed automatically when expired
- Session data synced with MongoDB user collection

### Post-Login Name Tag Check

After successful authentication:

1. User is redirected to dashboard/home
2. Client-side check: Fetch user session from `/api/auth/session`
3. Check if `user.nameTag` exists
4. If missing:

   - Show `NameTagModal` component (non-closable)
   - User must enter name part
   - Submit creates name tag via `/api/users/name-tag`
   - Modal closes only after successful creation

5. If exists:

   - Normal app flow continues
   - Name tag displayed throughout the app

## Firebase Configuration

- Place `firebase-service-account.json` in the project root (or `lib/auth/` directory)
- This file should contain complete Firebase configuration:
  - Service account credentials (for Admin SDK): `type`, `project_id`, `private_key_id`, `private_key`, `client_email`, etc.
  - Client SDK config (extracted from service account or added separately): `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`
- The file should be added to `.gitignore` for security
- Both Firebase Admin SDK (server) and Firebase Client SDK (browser) will initialize directly from this JSON file
- Implementation will read the JSON file and extract/use appropriate fields for each SDK
- No Firebase environment variables needed - everything comes from the JSON file

## Component Architecture (Atomic Design)

### Design Philosophy

Components are organized using Atomic Design principles for maximum reusability:

1. **Atoms**: Basic, indivisible UI elements (Button, Input, Avatar)

   - Single responsibility
   - Highly reusable
   - No business logic

2. **Molecules**: Simple combinations of atoms (FormField, SearchBar)

   - Combine 2-3 atoms
   - Still relatively simple
   - Can have basic interactions

3. **Organisms**: Complex components with business logic (ExpenseForm, GroupCard)

   - Combine multiple molecules/atoms
   - Contain UI/business logic only
   - Never call repositories directly - only API routes
   - Domain-specific functionality

4. **Templates**: Page-level layout structures

   - Define page structure
   - Use organisms and molecules
   - No page-specific data

5. **Screens/Pages**: Actual page implementations

   - Use templates
   - Fetch and pass data
   - Handle page-specific logic

### Component Reusability

- All components are designed to be reusable across different screens/apps
- Components are self-contained with clear props interfaces
- Business logic separated from presentation
- Components can be composed to build complex UIs
- **Important**: Components never call repositories or database directly
- Components fetch data via API routes (fetch('/api/...')) or use React hooks that call API routes

### How Screens Use Components

```
Screen/Page
  └── Template (Layout structure)
      ├── Organisms (Complex features)
      │   ├── Molecules (Simple combinations)
      │   │   └── Atoms (Basic elements)
      │   └── Molecules
      └── Organisms
```

Example: Dashboard Screen

- Uses `DashboardLayout` template
- Contains `ExpenseList` organism
- Contains `GroupCard` organism
- Contains `Navigation` organism
- Each organism uses molecules (UserCard, AmountDisplay)
- Molecules use atoms (Avatar, Text, Badge)

## Responsive Design Strategy

- Mobile-first approach with Tailwind breakpoints
- Bottom navigation for mobile
- Sidebar navigation for desktop
- Touch-friendly components (minimum 44x44px)
- Optimized forms for mobile input
- Atomic components adapt to screen size automatically

## Repository Pattern Examples

### User Repository (lib/repos/user.repo.ts)

```typescript
import { UserModel } from '@/lib/db/models/User';

export async function getActiveUsers() {
  return UserModel.find({ isActive: true })
    .populate('groups')
    .lean();
}

export async function getUserById(userId: string) {
  return UserModel.findById(userId).lean();
}

export async function createUser(userData: CreateUserInput) {
  return UserModel.create(userData);
}

export async function updateUser(userId: string, updates: UpdateUserInput) {
  return UserModel.findByIdAndUpdate(userId, updates, { new: true }).lean();
}

export async function deleteUser(userId: string) {
  return UserModel.findByIdAndDelete(userId);
}

export async function createNameTag(userId: string, nameTagName: string) {
  // Generate unique number (check for uniqueness)
  let nameTagNumber = Math.floor(Math.random() * 10000);
  let isUnique = false;
  
  while (!isUnique) {
    const existing = await UserModel.findOne({ 
      nameTagNumber,
      _id: { $ne: userId }
    });
    if (!existing) {
      isUnique = true;
    } else {
      nameTagNumber = Math.floor(Math.random() * 10000);
    }
  }
  
  const nameTag = `${nameTagName}#${nameTagNumber}`;
  
  return UserModel.findByIdAndUpdate(
    userId,
    { 
      nameTag,
      nameTagName,
      nameTagNumber
    },
    { new: true }
  ).lean();
}

export async function getUserNameTag(userId: string) {
  const user = await UserModel.findById(userId).select('nameTag nameTagName nameTagNumber').lean();
  return user?.nameTag || null;
}
```

### Group Repository (lib/repos/group.repo.ts)

```typescript
import { GroupModel } from '@/lib/db/models/Group';

export async function getGroupsByUserId(userId: string) {
  return GroupModel.find({ members: userId })
    .populate('members')
    .populate('expenses')
    .lean();
}

export async function getGroupById(groupId: string) {
  return GroupModel.findById(groupId)
    .populate('members')
    .populate('expenses')
    .lean();
}

export async function createGroup(groupData: CreateGroupInput) {
  return GroupModel.create(groupData);
}

export async function addMemberToGroup(groupId: string, userId: string) {
  return GroupModel.findByIdAndUpdate(
    groupId,
    { $addToSet: { members: userId } },
    { new: true }
  ).lean();
}

export async function getUserByNameTag(nameTag: string) {
  return UserModel.findOne({ nameTag }).lean();
}

export async function searchUsersByNameTag(query: string) {
  // Search by name tag (partial match)
  return UserModel.find({
    nameTag: { $regex: query, $options: 'i' }
  })
    .select('nameTag nameTagName nameTagNumber')
    .limit(10)
    .lean();
}
```

### Invitation Repository (lib/repos/invitation.repo.ts)

```typescript
import { InvitationModel } from '@/lib/db/models/Invitation';

export async function createInvitation(invitationData: CreateInvitationInput) {
  return InvitationModel.create(invitationData);
}

export async function getInvitationsByUserId(userId: string) {
  return InvitationModel.find({ invitee: userId, status: 'pending' })
    .populate('group')
    .populate('inviter', 'nameTag')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getInvitationById(invitationId: string) {
  return InvitationModel.findById(invitationId)
    .populate('group')
    .populate('inviter', 'nameTag')
    .populate('invitee', 'nameTag')
    .lean();
}

export async function acceptInvitation(invitationId: string) {
  const invitation = await InvitationModel.findById(invitationId);
  if (!invitation) throw new Error('Invitation not found');
  
  // Add user to group
  await GroupModel.findByIdAndUpdate(
    invitation.group,
    { $addToSet: { members: invitation.invitee } }
  );
  
  // Update invitation status
  return InvitationModel.findByIdAndUpdate(
    invitationId,
    { status: 'accepted' },
    { new: true }
  ).lean();
}

export async function declineInvitation(invitationId: string) {
  return InvitationModel.findByIdAndUpdate(
    invitationId,
    { status: 'declined' },
    { new: true }
  ).lean();
}

export async function checkExistingInvitation(groupId: string, inviteeId: string) {
  return InvitationModel.findOne({
    group: groupId,
    invitee: inviteeId,
    status: 'pending'
  }).lean();
}
```

### Expense Repository (lib/repos/expense.repo.ts)

```typescript
import { ExpenseModel } from '@/lib/db/models/Expense';

export async function getExpensesByGroupId(groupId: string) {
  return ExpenseModel.find({ group: groupId })
    .populate('paidBy')
    .populate('splits.user')
    .sort({ createdAt: -1 })
    .lean();
}

export async function getExpenseById(expenseId: string) {
  return ExpenseModel.findById(expenseId)
    .populate('paidBy')
    .populate('splits.user')
    .lean();
}

export async function createExpense(expenseData: CreateExpenseInput) {
  return ExpenseModel.create(expenseData);
}

export async function updateExpense(expenseId: string, updates: UpdateExpenseInput) {
  return ExpenseModel.findByIdAndUpdate(expenseId, updates, { new: true }).lean();
}
```

### API Route Example (app/api/users/route.ts)

```typescript
import { getActiveUsers } from '@/lib/repos/user.repo';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const active = searchParams.get('active');
    
    if (active === 'true') {
      const users = await getActiveUsers();
      return NextResponse.json(users);
    }
    
    // ... other logic
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}
```

## Name Tag System

### Overview

Every user must have a unique name tag in the format: `<user_designed_name>#<system_generated_number>`

### Components

1. **User Model Fields**:

   - `nameTag`: String - Full name tag (e.g., "john#1234")
   - `nameTagName`: String - User-designed name part (e.g., "john")
   - `nameTagNumber`: Number - System-generated unique number (e.g., 1234)

2. **Name Tag Generation**:

   - User provides the name part (alphanumeric, 3-20 characters)
   - System generates a unique 4-digit number (0-9999)
   - Format: `{nameTagName}#{nameTagNumber}`
   - Number uniqueness is checked against existing users

3. **Post-Login Flow**:

   - After successful login, check if user has `nameTag`
   - If missing, show non-closable modal/popup
   - Modal requires user to enter name part
   - System generates number and creates name tag
   - Modal cannot be closed until name tag is created

4. **Name Tag Modal Component**:

   - Non-closable (no close button, no backdrop click to close)
   - Input field for name part
   - Validation (alphanumeric, length, uniqueness check)
   - Submit button to create name tag
   - Loading state during creation

5. **API Endpoint**:

   - `POST /api/users/name-tag` - Create/update name tag
   - Validates name format
   - Generates unique number
   - Updates user record

### Implementation Details

```typescript
// lib/repos/user.repo.ts
export async function createNameTag(userId: string, nameTagName: string) {
  // Generate unique number
  // Check uniqueness
  // Create name tag
  // Update user
}

// components/organisms/NameTagModal/NameTagModal.tsx
// - Non-closable modal
// - Name input with validation
// - Submit handler
// - Loading state

// app/api/users/name-tag/route.ts
// - Validate input
// - Call repository
// - Return name tag
```

#### Usage in UI

- Display name tag in user cards, avatars, activity feed
- Use name tag for user identification across the app
- Show name tag in groups, expenses, settlements
- Use name tag for searching and inviting users to groups
- Display inviter's name tag in invitation cards

#### Validation Rules

- **Name part**: 3-20 characters
- **Characters**: Alphanumeric only (letters and numbers, no spaces or special characters)
- **Uniqueness**: Case-insensitive check for name part (can have same name with different numbers)
- **Number part**: 4-digit (0-9999), system-generated, must be unique across all users
- **Format**: `{nameTagName}#{nameTagNumber}` (e.g., "john#1234", "alice#5678")

#### React Hook

```typescript
// lib/hooks/useNameTag.ts
export function useNameTag() {
  // Check if current user has name tag
  // Show modal if missing
  // Handle name tag creation
  // Return name tag status and creation function
}
```

#### Validation Rules

- Name part: 3-20 characters
- Alphanumeric only (letters and numbers)
- Case-insensitive uniqueness check
- Number part: 4-digit (0-9999), system-generated, unique

## Group Invitation System

### Overview

Users can invite others to their groups using name tags. The invitation system allows searching by name tag and sending invitations.

### Components

1. **Invitation Model**:

   - `inviter`: ObjectId (user who sent invitation)
   - `invitee`: ObjectId (user being invited)
   - `group`: ObjectId (group being invited to)
   - `status`: String ('pending', 'accepted', 'declined')
   - `createdAt`: Date
   - `updatedAt`: Date

2. **Name Tag Search**:

   - Search users by name tag (partial match)
   - Display matching users with their name tags
   - Select user to invite

3. **Invitation Flow**:

   - User opens "Invite to Group" modal
   - Searches for user by name tag
   - Selects user from results
   - Sends invitation
   - Invitee receives notification
   - Invitee can accept or decline

4. **UI Components**:

   - `InviteUserModal`: Modal for searching and inviting users
   - `NameTagSearch`: Search input with autocomplete
   - `InvitationList`: List of pending invitations
   - `InvitationCard`: Individual invitation with accept/decline buttons

5. **API Endpoints**:

   - `POST /api/groups/[groupId]/invite` - Send invitation by name tag
   - `GET /api/invitations` - Get user's pending invitations
   - `POST /api/invitations/[invitationId]/accept` - Accept invitation
   - `POST /api/invitations/[invitationId]/decline` - Decline invitation
   - `GET /api/users/search?q={nameTag}` - Search users by name tag

6. **Validation**:

   - Cannot invite user who is already a member
   - Cannot send duplicate pending invitations
   - Cannot invite yourself
   - Name tag must exist and be valid

### Implementation Details

```typescript
// Invitation flow example
1. User searches for "john#1234"
2. API returns user if found
3. User clicks "Invite" button
4. API creates invitation record
5. Notification sent to invitee (real-time if online)
6. Invitee sees invitation in their list and notification panel
7. Invitee accepts/declines from invitation card or notification
8. If accepted, user added to group and activity logged
9. If declined, invitation marked as declined
```

### Invitation States

- **Pending**: Invitation sent, awaiting response
- **Accepted**: User accepted, added to group
- **Declined**: User declined invitation

## Debt Simplification Algorithm

Use a graph-based approach:

1. Build a directed graph of debts (creditor → debtor → amount)
2. Find cycles and simplify them
3. Minimize number of transactions using graph algorithms
4. Return optimized settlement list