# 📚 Book Club

A serverless Book Club app built with React, TypeScript, and AWS Amplify Gen 2.

Track your reading list, share book reviews with friends, upload book covers, and organize your personal library with real-time updates.

## Quick Start

### Prerequisites
- Node.js 18+
- AWS Account
- AWS credentials configured

### Installation

```bash
# Install dependencies
npm install

# Configure AWS credentials
npx ampx configure profile

# Start cloud sandbox (backend)
npx ampx sandbox

# In a separate terminal, start frontend
npm run dev
```

Visit `http://localhost:5173` to see the application.

## Features

- **Authentication** - Secure sign-up/sign-in with email verification (Amazon Cognito)
- **Book Management** - Add books with title, author, ISBN, description
- **Reading Status** - Track books as Want to Read, Reading, Completed, or DNF (Did Not Finish)
- **Book Ratings** - Rate books 1-5 stars
- **Reading Progress** - Track current page and total pages with visual progress bar
- **Genre Organization** - Categorize books by genre (Fiction, Mystery, Sci-Fi, etc.)
- **Book Covers** - Upload book cover images (Amazon S3)
- **Reviews & Discussions** - Write reviews and discuss books with club members
- **Real-time Updates** - Live synchronization across all users (AWS AppSync)

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Backend:** AWS Amplify Gen 2
- **Authentication:** Amazon Cognito
- **API:** AWS AppSync (GraphQL)
- **Database:** Amazon DynamoDB
- **Storage:** Amazon S3
- **Hosting:** AWS Amplify Hosting (CloudFront CDN)

## Project Structure

```
book-club/
├── amplify/              # Backend infrastructure-as-code
│   ├── auth/            # Cognito authentication config
│   ├── data/            # GraphQL API & DynamoDB schema
│   ├── storage/         # S3 storage config
│   └── backend.ts       # Backend orchestration
├── src/                 # React frontend
│   ├── components/      # UI components
│   │   ├── BookDashboard.tsx
│   │   ├── BookForm.tsx
│   │   ├── GenreManager.tsx
│   │   └── BookCoverUpload.tsx
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
└── package.json
```

## Data Models

### Book
- Title, Author, ISBN, Description
- Genre (Fiction, Non-Fiction, Mystery, Sci-Fi, Fantasy, etc.)
- Status (Want to Read, Reading, Completed, DNF)
- Rating (1-5 stars)
- Page tracking (current page / total pages)
- Dates (started, finished)

### BookCover
- Uploaded images linked to books
- Stored in Amazon S3

### Review
- Book reviews and discussions
- Ratings and comments
- Shared with club members

## Development Commands

```bash
# Development
npm run dev                  # Start Vite dev server
npx ampx sandbox            # Start cloud sandbox
npx ampx sandbox delete     # Clean up sandbox

# Production
npm run build               # Build for production
npm run preview             # Preview production build
npx ampx pipeline-deploy    # Deploy to AWS

# Code Quality
npm run lint                # Run ESLint
```

## Deployment

### Option 1: Direct Deploy
```bash
npx ampx pipeline-deploy --branch main
```

### Option 2: CI/CD with GitHub
1. Push to GitHub
2. Connect repository in AWS Amplify Console
3. Automatic deployments on every push

## AWS Resources

The application provisions these AWS services:

| Service | Purpose |
|---------|---------|
| Amazon Cognito | User authentication |
| AWS AppSync | GraphQL API |
| Amazon DynamoDB | NoSQL database (Book, BookCover, Review tables) |
| Amazon S3 | Book cover image storage |
| Amazon CloudFront | CDN |
| AWS IAM | Access management |

## License

MIT
