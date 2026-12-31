# Contributing to Quarrix

Thanks for helping. Bug reports, ideas, better texts and code are all welcome.

## Reporting a bug or asking for a feature

[Open an issue](https://github.com/nexonic-technologies/quarrix/issues/new/choose) and pick a form. For a bug, add your
version, your computer and the exact steps. Leave out names, emails and phone numbers from your leads.

Security problems: please write to info@nexonictechnologies.com instead of opening a public issue.

## Changing code

1. Fork the repository and create a branch from `main`.
2. Keep the change to one topic, and add or update a test when behaviour changes.
3. Check it:

   ```bash
   npm install
   npm run dev        # try the app
   npm run typecheck
   npm test
   ```

4. Open a pull request that says what changed and how you tested it.

The Android edition is a separate project in [`android/`](android/README.md).

A new data source must be public and allowed to be used this way. Add the link to its terms to the pull request.
Quarrix keeps everything on the user's computer: changes that send data anywhere else are not accepted.

By contributing you agree that your work is published under the [MIT licence](LICENSE).

Be kind and patient. Disagree with ideas, not with people.
