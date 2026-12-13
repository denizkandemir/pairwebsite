import type { FieldHook, RowField } from 'payload'
import { slugField } from 'payload'
import { slugify } from 'payload/shared'

// Shared slug field: unique, indexed, generated from `useAsSlug` on the first save and stable
// afterwards (so live URLs don't break), editable by hand in the sidebar.
//
// Why the extra beforeValidate hook: Payload's slugField generates the slug in an async
// beforeChange hook on its hidden checkbox, but Payload processes a document's fields in
// parallel, so the required `slug` field is validated before that hook has finished. Creating a
// document through the API without a slug then fails with "This field is required."
// beforeValidate runs as a separate pass that completes before beforeChange, so filling an
// empty slug there avoids the race. A slug that is already set is never touched.
export const slug = (useAsSlug: string): RowField => {
  const fillEmptySlug: FieldHook = ({ value, data }) => {
    if (typeof value === 'string' && value.trim() !== '') return value
    const source = data?.[useAsSlug]
    return typeof source === 'string' && source.trim() !== '' ? slugify(source) : value
  }

  return slugField({
    useAsSlug,
    overrides: (row) => ({
      ...row,
      fields: row.fields.map((field) =>
        'name' in field && field.name === 'slug'
          ? {
              ...field,
              label: 'Slug',
              hooks: {
                ...('hooks' in field ? field.hooks : undefined),
                beforeValidate: [fillEmptySlug],
              },
            }
          : field,
      ),
    }),
  })
}
