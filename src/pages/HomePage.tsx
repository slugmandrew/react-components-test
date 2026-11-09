import { FC } from "react"
import { useMemo, useRef, useState } from "react"
import { Anchor, Badge, Group, Select, Stack, Text, TextInput, Title } from "@mantine/core"
import { ColumnDef, PaginationState, SortingState } from "@tanstack/react-table"
import { ActionCard, BaseModal, Button, CardGrid, Icon, Page, Table } from "../lib/main"

type DocumentStatus = "Archived" | "Needs review" | "Processing"

type ExampleDocument = {
  id: string
  name: string
  type: string
  owner: string
  updated: string
  status: DocumentStatus
}

// Deliberately local and deterministic: changing the design never needs a backend.
const documents: ExampleDocument[] = [
  { id: "INV-1042", name: "Northwind sales invoice", type: "Invoice", owner: "Alex Morgan", updated: "2026-10-09", status: "Needs review" },
  { id: "PO-0286", name: "Office supplies purchase order", type: "Purchase order", owner: "Sam Taylor", updated: "2026-10-08", status: "Archived" },
  { id: "DN-0819", name: "Warehouse delivery note", type: "Delivery note", owner: "Jamie Lee", updated: "2026-10-08", status: "Processing" },
  { id: "INV-1041", name: "Contoso services invoice", type: "Invoice", owner: "Alex Morgan", updated: "2026-10-07", status: "Archived" },
  { id: "CON-0103", name: "Annual support agreement", type: "Contract", owner: "Sam Taylor", updated: "2026-10-06", status: "Needs review" },
  { id: "ST-0094", name: "September account statement", type: "Statement", owner: "Jamie Lee", updated: "2026-10-05", status: "Archived" },
]

const statusColors: Record<DocumentStatus, string> = { Archived: "green", "Needs review": "yellow", Processing: "blue" }
const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(date))

export const HomePage: FC = () => {
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<string | null>(null)
  const [sorting, setSorting] = useState<SortingState>([{ id: "updated", desc: true }])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [selectedDocument, setSelectedDocument] = useState<ExampleDocument | null>(null)
  const [uploadsOpened, setUploadsOpened] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const resetPage = () => setPagination((current) => ({ ...current, pageIndex: 0 }))
  const searchDocuments = (reviewOnly = false) => {
    setQuery("")
    setStatus(reviewOnly ? "Needs review" : null)
    resetPage()
    searchRef.current?.scrollIntoView({ block: "center", behavior: "instant" })
    searchRef.current?.focus({ preventScroll: true })
  }

  const filteredDocuments = useMemo(
    () =>
      documents.filter(
        (document) =>
          (!status || document.status === status) &&
          [document.name, document.id, document.type, document.owner].some((value) => value.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [query, status],
  )

  const columns = useMemo<ColumnDef<ExampleDocument>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Document",
        size: 290,
        cell: ({ row }) => (
          <Stack gap={2}>
            <Anchor component="button" ta="left" fw={500} onClick={() => setSelectedDocument(row.original)}>
              {row.original.name}
            </Anchor>
            <Text size="xs" c="dimmed">
              {row.original.id}
            </Text>
          </Stack>
        ),
      },
      { accessorKey: "type", header: "Type", size: 155 },
      {
        accessorKey: "status",
        header: "Status",
        size: 155,
        cell: ({ row }) => (
          <Badge color={statusColors[row.original.status]} variant="light">
            {row.original.status}
          </Badge>
        ),
      },
      { accessorKey: "owner", header: "Owner", size: 150 },
      { accessorKey: "updated", header: "Updated", size: 135, cell: ({ row }) => formatDate(row.original.updated) },
    ],
    [],
  )

  return (
    <>
      <Page
        title="Home"
        header={{
          title: "Welcome admin, what would you like to do today?",
          highlight: "admin",
          description: "To get started, use the options below.",
          rightSection: [
            <Button key="uploads" variant="outline" leftIcon="arrow-up-from-bracket" onClick={() => setUploadsOpened(true)}>
              Uploads
            </Button>,
            <Button key="search" leftIcon="plus" onClick={() => searchDocuments()}>
              New search
            </Button>,
          ],
        }}>
        <Stack gap="lg" pb={{ base: 160, sm: 32 }}>
          <Stack component="section" aria-labelledby="home-search-heading" gap="md">
            <Title id="home-search-heading" order={2} size="sm" tt="uppercase" style={{ letterSpacing: "0.08em" }}>
              Search
            </Title>
            <CardGrid>
              <ActionCard
                itemText="All documents"
                icon="magnifying-glass"
                secondaryText="Browse your document archive"
                onClick={() => searchDocuments()}
                secondaryActions={[
                  { label: "View latest document", icon: "file", onClick: () => setSelectedDocument(documents[0]) },
                  { label: "Review pending documents", icon: "clock", onClick: () => searchDocuments(true) },
                ]}
              />
              <ActionCard
                itemText="Needs review"
                icon="file-circle-question"
                secondaryText="2 documents waiting for your attention"
                active={status === "Needs review"}
                onClick={() => searchDocuments(true)}
              />
            </CardGrid>
          </Stack>

          <Stack component="section" aria-labelledby="home-documents-heading" gap="md">
            <Group justify="space-between" align="center">
              <Title id="home-documents-heading" order={2} size="h3">
                Recent documents
              </Title>
              <Button variant="subtle" leftIcon="filter-slash" disabled={!query && !status} onClick={() => searchDocuments()}>
                Clear filters
              </Button>
            </Group>
            <Group align="flex-end">
              <TextInput
                ref={searchRef}
                label="Search documents"
                placeholder="Name, reference or owner"
                variant="outline"
                leftSection={<Icon name="magnifying-glass" />}
                value={query}
                onChange={(event) => {
                  setQuery(event.currentTarget.value)
                  resetPage()
                }}
                w={{ base: "100%", sm: 340 }}
              />
              <Select
                label="Status"
                placeholder="All statuses"
                variant="outline"
                clearable
                data={Object.keys(statusColors)}
                value={status}
                onChange={(value) => {
                  setStatus(value)
                  resetPage()
                }}
                w={{ base: "100%", sm: 210 }}
              />
            </Group>
            <Table
              columns={columns}
              data={filteredDocuments}
              caption="Example documents — local preview data"
              sorting={{ state: sorting, setSortingState: setSorting, manualSorting: false }}
              pagination={
                filteredDocuments.length
                  ? {
                      state: pagination,
                      setPaginationState: setPagination,
                      fullResultCount: filteredDocuments.length,
                      manualPagination: false,
                      pageSizes: ["5", "10"],
                    }
                  : undefined
              }
            />
          </Stack>
        </Stack>
      </Page>

      <BaseModal title="Document details" opened={!!selectedDocument} onClose={() => setSelectedDocument(null)}>
        {selectedDocument && (
          <Stack>
            <Title order={3}>{selectedDocument.name}</Title>
            <Badge color={statusColors[selectedDocument.status]} variant="light">
              {selectedDocument.status}
            </Badge>
            <Text>Reference: {selectedDocument.id}</Text>
            <Text>Type: {selectedDocument.type}</Text>
            <Text>Owner: {selectedDocument.owner}</Text>
            <Text>Updated: {formatDate(selectedDocument.updated)}</Text>
            <Text size="sm" c="dimmed">
              Sample document for previewing the shared components.
            </Text>
          </Stack>
        )}
      </BaseModal>

      <BaseModal title="Uploads" opened={uploadsOpened} onClose={() => setUploadsOpened(false)}>
        <Stack>
          <Text>Recent upload activity</Text>
          <Group justify="space-between">
            <Text size="sm">Warehouse delivery note.pdf</Text>
            <Badge color="petroleum" variant="light">
              Processing
            </Badge>
          </Group>
          <Group justify="space-between">
            <Text size="sm">Contoso services invoice.pdf</Text>
            <Badge color="green" variant="light">
              Complete
            </Badge>
          </Group>
          <Text size="sm" c="dimmed">
            This is sample activity for the local design preview.
          </Text>
        </Stack>
      </BaseModal>
    </>
  )
}
