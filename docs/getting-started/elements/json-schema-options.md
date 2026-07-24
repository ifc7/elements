# JsonSchema Configuration Options

- `schemaDescriptionUrl` - JSON Schema document URL, supporting `http://`, `https://`, and documents containing `$ref` to other http(s) documents.
- `schemaDescriptionDocument` - JSON Schema document, provided as YAML string, JSON string, or JavaScript object.
- `basePath` - Helps when using `router: 'history'` but docs are in a subdirectory like `https://example.com/docs/schemas`.
- `hideInternal` - Pass `true` to filter out any schemas marked as internal with `x-internal`.
- `hideExport` - Pass `true` to hide the Export button on the overview section of the documentation.
- `layout` - There are three layouts for JsonSchema:
  - `sidebar` - (default) Three-column design with a sidebar that can be resized.
  - `responsive` - Like `sidebar`, except at small screen sizes it collapses the sidebar into a drawer that can be toggled open.
  - `stacked` - Everything in a single column, making integrations with existing websites that have their own sidebar or other columns already.
- `logo` - URL to an image that displays as a small square logo next to the title, above the table of contents.
- `maxRefDepth` - Limits how deeply `$ref` values are resolved when rendering schemas.
- `router` - Determines how navigation should work:
  - `history` - (default) uses the HTML5 history API to keep the UI in sync with the URL.
  - `hash` - uses the hash portion of the URL to keep the UI in sync with the URL.
  - `memory` - keeps the history of your "URL" in memory (doesn't read or write to the address bar).
  - `static` - renders using the StaticRouter which can help render pages on the server.

## Navigation model

- **Overview** renders the root JSON Schema document.
- **Schemas** lists each entry under `$defs` (preferred) or `definitions` as its own model page.
- Schema pages support the same `$ref` resolution and examples as OpenAPI model pages.
