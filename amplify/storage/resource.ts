import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'bookClubStorage',
  access: (allow) => ({
    // All authenticated users can upload and view book covers
    'book-covers/*': [
      allow.authenticated.to(['read', 'write', 'delete']),
    ],
  }),
});
