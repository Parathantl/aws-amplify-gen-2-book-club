import { defineData, a, type ClientSchema } from '@aws-amplify/backend';

const schema = a.schema({
  // Genre model - user manageable genres
  Genre: a.model({
    name: a.string().required(),
    color: a.string(), // Hex color code for UI
    books: a.hasMany('Book', 'genreId'), // Reference back to books
    createdAt: a.datetime(),
  })
  .authorization((allow) => [
    allow.owner(),
    allow.authenticated().to(['read']),
  ]),

  // Book model
  Book: a.model({
    title: a.string().required(),
    author: a.string().required(),
    isbn: a.string(),
    description: a.string(),
    genreId: a.id(), // Reference to Genre model
    genre: a.belongsTo('Genre', 'genreId'),
    status: a.enum(['WANT_TO_READ', 'READING', 'COMPLETED', 'DNF']), // DNF = Did Not Finish
    rating: a.integer(), // 1-5 stars
    startedDate: a.date(),
    finishedDate: a.date(),
    pageCount: a.integer(),
    currentPage: a.integer(),
    coverImage: a.hasMany('BookCover', 'bookId'),
    reviews: a.hasMany('Review', 'bookId'),
    createdAt: a.datetime(),
    updatedAt: a.datetime(),
  })
  .authorization((allow) => [
    allow.owner(),           // Owner has full access
    allow.authenticated().to(['read']), // Club members can view
  ]),

  // Book cover images
  BookCover: a.model({
    bookId: a.id().required(),
    book: a.belongsTo('Book', 'bookId'),
    fileName: a.string().required(),
    fileKey: a.string().required(), // S3 key
    fileType: a.string(),
    uploadedBy: a.string(),
    uploadedAt: a.datetime(),
  })
  .authorization((allow) => [
    allow.owner(),
    allow.authenticated().to(['read']),
  ]),

  // Reviews and discussions
  Review: a.model({
    bookId: a.id().required(),
    book: a.belongsTo('Book', 'bookId'),
    content: a.string().required(),
    rating: a.integer(), // 1-5 stars
    author: a.string().required(),
    createdAt: a.datetime(),
  })
  .authorization((allow) => [
    allow.owner(),
    allow.authenticated().to(['read', 'create']),
  ]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
