# School website administration

Open `/admin`. The initial login email is `godsonsschool@gamail.com`, exactly as supplied by the owner. Use the initial password supplied privately in the project conversation. No plaintext password is committed. The first login requires a new password of at least ten characters. The account email can also be corrected or changed under **Account & backups**.

## Edit and publish

1. Open **All website pages** and choose a page. Every original school page is included.
2. The page preview supplies editable text, images, links and formatted content. Search or use the Text, Images, Links, Tables & content, and Header & footer filters.
3. Edit the values. The preview responds to text/image changes. Interactive tabs and carousels remain usable in the preview; choose a different tab to see its fields. Navigation links inside the preview are disabled so the selected page stays open.
4. **Save draft** persists the changes and refreshes the preview. Collection/layout changes and newly added album content may require this refresh. Visitors continue to see the published version.
5. **Publish changes** saves and publishes the reviewed draft. Open the site in a private browser window to check the public version; the signed-in browser displays the administrator draft preview.

Page titles, search descriptions and visibility are editable. The homepage must remain visible. Hiding a page makes its public URL unavailable and removes it from the sitemap; update navigation links separately if needed. **Restore defaults** resets that page's content overrides and metadata in the draft. Shared header/footer settings and collection edits are managed separately.

## Content areas

| Area                   | Controls                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| Homepage slides        | All seven original slides, photographs, labels and copy; reorder, duplicate or remove, retaining at least one |
| School & contact       | School name, address, phone, email, directions, Facebook and admission year                                   |
| Menus & pathways       | Navigation groups, destinations and homepage visitor pathways                                                 |
| Academics / Facilities | Existing programme and campus information, descriptions and photographs                                       |
| Media library          | Original school photos/PDFs and new uploads; search and pagination                                            |
| Photo albums           | Rename albums, add approved photos, create new event albums and hide gallery photographs                      |
| Documents              | Add PDF directory entries and edit existing page PDF links through the page editor                            |
| Enquiries              | Private admission, contact and visit submissions; new/contacted/closed status                                 |
| Versions & activity    | Last five published content backups and recent administrator actions                                          |
| Account & backups      | Change login details; export/import draft content JSON                                                        |

Programme/facility page identifiers correspond to existing website routes. Edit their content while retaining these identifiers. A new album automatically receives `/gallery/albums/its-slug`. The original archive is preserved in source control; hidden photographs are retained rather than destroyed.

## Photos, PDFs and tables

Upload JPG, PNG, WebP, AVIF or PDF files up to **4 MB**. Larger photographs are resized in the browser; the server normalizes supported images to WebP, up to 2000 pixels wide. PDFs keep their original bytes. Draft uploads are accessible only to signed-in administrators until referenced by published content. Published media is served through the website; the underlying storage remains private.

Use **Choose photograph** to replace an image. For documents, choose a PDF in the library, copy its address, and update the link field or the rich-text link in the relevant page. The formatted content editor retains existing tables; edit the cells directly. Its toolbar supports headings, bold, italic, lists, undo and links. Pasted content becomes plain text. Scripts and unsafe HTML are removed on save.

## Persistence and deployment

The connected Vercel project is `godsonsschools`, project ID `prj_jaJOC8v315pGQVFPrq3GAsMPNODp`. A private Blob store named `godsons-school-cms` was attached in Mumbai (`bom1`) and Vercel supplies its server-only `BLOB_READ_WRITE_TOKEN` in all environments. No token is included in this repository.

Public content starts with the original website defaults. Cloud state is initialized on the first administration request that needs to write. Content, salted password hashes, session signing material, rate limits, version history and enquiries are private. Uploads are also private objects. Server writes use conditional ETags to avoid overwriting another administrator's concurrent changes. A stale draft save returns a reload message.

Local development uses `.local/cms`, which is ignored by Git and excluded from deployment tracing. It is not an in-memory demo. Set `CMS_LOCAL_DIRECTORY=cms-e2e` to isolate tests under `.local/cms-e2e`. This setting accepts a folder name, not an arbitrary filesystem path. Never use the local file store for Vercel production.

Changing a password revokes other sessions. Sessions expire after eight hours and use HTTP-only cookies. Mutation endpoints require a valid session, same-origin request and CSRF token. Initial credentials cannot publish until the owner changes the password.

## Backups and enquiries

Content backups contain website content only. They exclude passwords, session secrets, private enquiries and media file bytes. Keep the existing media storage when restoring a content backup. Imported JSON is validated when saved and remains a draft until published. Version restore also creates a draft for review.

Enquiries are stored in the private dashboard, without automatic email delivery. The form uses consent, input validation, a spam trap, a minimum review time, idempotent request IDs and a five-submissions-per-ten-minutes limit. The inbox accepts up to 1000 enquiries; when full, the form asks visitors to contact the school directly. Review retention periodically. Contact the project maintainer for bulk export or removal of private records. No real school email is sent by local tests.

## Browser verification

The public tests run against a local production server with Microsoft Edge. Admin tests additionally require an ignored `.local/admin-test-input.json` containing `email`, `password` and a distinct random `newPassword`. Supply these privately, not as committed test fixtures. Start a server with `CMS_LOCAL_DIRECTORY=cms-e2e` and set `BASE_URL` to its localhost origin. The admin suite refuses to run against external hosts. Use fresh isolated test state for a complete first-login run. Tests publish temporary content only to that isolated store and restore the default public content at the end.

Never run destructive integration tests against the school's production storage. A production check can verify the login screen and normal unauthenticated access without changing the owner's password or published content.
