# Mailchimp MCP Server

[![npm version](https://img.shields.io/npm/v/@joselmg/mailchimp-mcp-server)](https://www.npmjs.com/package/@joselmg/mailchimp-mcp-server)

> **This is a fork of [AgentX-ai/mailchimp-mcp](https://github.com/AgentX-ai/mailchimp-mcp)**, all credit for the
> original server to [AgentX](https://www.agentx.so/mcp/mailchimp). This fork adds 12 read-only campaign analytics
> tools (who clicked what, who opened, email activity timeline, etc. — see
> [Campaign Analytics](#campaign-analytics-person--link-level-detail)) and 7 campaign management (write) tools for
> creating, editing and scheduling campaigns — see
> [Campaign Creation & Scheduling](#campaign-creation--scheduling). An
> [upstream PR](https://github.com/AgentX-ai/mailchimp-mcp/pull/3) is open to merge the analytics tools back into the original.

[![Watch the Notion Tutorial video](https://img.shields.io/badge/Watch_on-YouTube-red?logo=youtube&style=for-the-badge)](https://youtu.be/YcUrRAnFp8Q)
[![Website](https://img.shields.io/badge/Website-🌐-purple)](https://www.agentx.so/mcp/mailchimp)

A Model Context Protocol (MCP) server that provides access to Mailchimp's Marketing API for email marketing data retrieval and campaign creation, editing and scheduling.

## Usage

The server can be used with any MCP client. Configure your client to use:

```json
{
  "mcpServers": {
    "mailchimp": {
      "command": "npx",
      "args": ["@joselmg/mailchimp-mcp-server"],
      "env": {
        "MAILCHIMP_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

## Features

This MCP server supports the following Mailchimp Marketing API endpoints (read operations, plus campaign draft, content, test-send and scheduling management — no immediate-send tool by design):

### Automation Management

**Note about automations:** These endpoints are for classic automations, not automation flows. Unfortunately those are not available in the [Mailchimp API](https://mailchimp.com/developer/marketing/api/customer-journeys-journeys-steps-actions/) as of yet.

- **List Automations** - Get all automations in your account
- **Get Automation** - Retrieve details of a specific automation

### Automation Email Management

- **List Automation Emails** - Get all emails in an automation
- **Get Automation Email** - Retrieve details of a specific email

### Subscriber Management

- **List Automation Subscribers** - View subscribers in automation queue
- **Get Automation Queue** - Get the automation email queue

### List Management

- **List Lists** - Get all lists in your account
- **Get List** - Retrieve details of a specific list

### Campaign Management

- **List Campaigns** - Get campaigns in your account, paged and filterable by status
- **Get Campaign** - Retrieve details of a specific campaign

### Campaign Creation & Scheduling

- **Create Campaign** (`create_campaign`) - Create a new draft campaign, regular or A/B subject-line test (nothing is sent)
- **Update Campaign Settings** (`update_campaign_settings`) - Change subject, sender, reply-to, title or preview text of an unsent campaign
- **Set Campaign Content** (`set_campaign_content`) - Set the email body from raw HTML or an existing template
- **Send Test Email** (`send_test_email`) - Send a preview to specific addresses only
- **Schedule Campaign** (`schedule_campaign`) - Schedule the real send (UTC, quarter-hour boundaries)
- **Unschedule Campaign** (`unschedule_campaign`) - Cancel a scheduled send before it goes out
- **Delete Campaign** (`delete_campaign`) - Permanently delete an unsent campaign (irreversible)

> **Draft workflow:** `create_campaign` → `set_campaign_content` → `send_test_email` → `schedule_campaign`. There is deliberately no `send_campaign` (immediate send): scheduling is the only real-send path and stays reversible via `unschedule_campaign` until the send time.

### Member Management

- **List Members** - Get members of a specific list (paged)
- **Get Member** - Retrieve details of a specific member

### Segment Management

- **List Segments** - Get segments of a specific list (paged)
- **Get Segment** - Retrieve details of a specific segment

### Template Management

- **List Templates** - Get all templates in your account
- **Get Template** - Retrieve details of a specific template

### Reports and Analytics

- **Get Automation Report** - Get automation report data
- **Get Automation Email Report** - Get automation email report data
- **Get Subscriber Activity** - Get subscriber activity for an automation email
- **List Campaign Reports** - Get campaign reports (paged)
- **Get Campaign Report** - Get detailed report for a specific campaign

#### Campaign Analytics (person & link level detail)

- **Get Click Details** (`get_click_details`) - Links in a campaign with total/unique clicks
- **List Link Clickers** (`list_link_clickers`) - The members who clicked a specific link
- **Get Open Details** (`get_open_details`) - The members who opened and how many times
- **List Email Activity** (`list_email_activity`) - Per-subscriber timeline of opens, clicks (with URL) and bounces
- **Get Member Email Activity** (`get_member_email_activity`) - Activity timeline for one subscriber
- **Get Report Locations** (`get_report_locations`) - Opens broken down by geography
- **Get Domain Performance** (`get_domain_performance`) - Stats by recipient email domain (gmail, outlook, etc.)
- **List Sent To** (`list_sent_to`) - Recipients the campaign was sent to and their status
- **List Unsubscribed** (`list_unsubscribed`) - Members who unsubscribed from the campaign
- **List Abuse Reports** (`list_abuse_reports`) - Spam complaints for the campaign
- **Get Advice** (`get_advice`) - Mailchimp's automated feedback on the campaign
- **Get E-commerce Product Activity** (`get_ecommerce_product_activity`) - Revenue/products driven by the campaign

> **Finding who clicked a link:** call `list_campaigns` → `get_click_details` (to get the link `id`) → `list_link_clickers` with that `link_id`. Member-level tools accept `count` (default 100, max 1000) and `offset` for pagination.

### Account Information

- **Get Account** - Get account information and statistics

### Folder Management

- **List Folders** - Get all campaign folders
- **Get Folder** - Retrieve details of a specific folder

### File Manager

- **List Files** - Get all files in the File Manager
- **Get File** - Retrieve details of a specific file

### Landing Pages

- **List Landing Pages** - Get all landing pages
- **Get Landing Page** - Retrieve details of a specific landing page

### E-commerce

- **List Stores** - Get all e-commerce stores
- **Get Store** - Retrieve details of a specific store
- **List Products** - Get all products in a store
- **Get Product** - Retrieve details of a specific product
- **List Orders** - Get all orders in a store
- **Get Order** - Retrieve details of a specific order

### Conversations

- **List Conversations** - Get all conversations
- **Get Conversation** - Retrieve details of a specific conversation

### Merge Fields

- **List Merge Fields** - Get all merge fields in a specific list
- **Get Merge Field** - Retrieve details of a specific merge field

## Local Installation

Requires **Node.js 18 or newer** (the server uses the built-in `fetch`).

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the project:
   ```bash
   npm run build
   ```

### Configuration

Set the following environment variable:

```bash
MAILCHIMP_API_KEY=your-mailchimp-api-key-here
```

Your Mailchimp API key should include the data center suffix (e.g., `xxxxxxxxxxxxxxxx-us1`).

Optional: `MAILCHIMP_TIMEOUT_MS` (default `30000`) caps how long a single Mailchimp request
may take before it fails with an explicit timeout instead of hanging the MCP client.

### Error handling

Failures are returned as MCP tool results flagged `isError`, carrying Mailchimp's own
`detail` message and any per-field validation errors — not as JSON-RPC protocol errors,
which MCP clients tend to render as a generic "connection failed". Reads are retried twice
on timeouts, connection resets and 5xx; writes are retried only on `429` (rate limit), where
Mailchimp rejects the call before applying it.

### Available Tools

#### Automation Management

##### list_automations

Lists all automations in your Mailchimp account.

```typescript
// No parameters required
```

##### get_automation

Get details of a specific automation by workflow ID.

```typescript
{
  workflow_id: string; // Required: The workflow ID of the automation
}
```

#### Automation Email Management

##### list_automation_emails

List all emails in an automation.

```typescript
{
  workflow_id: string; // Required: The workflow ID
}
```

##### get_automation_email

Get details of a specific email in an automation.

```typescript
{
  workflow_id: string; // Required: The workflow ID
  email_id: string; // Required: The email ID
}
```

#### Subscriber Management

##### list_automation_subscribers

List subscribers in an automation email queue.

```typescript
{
  workflow_id: string; // Required: The workflow ID
  email_id: string; // Required: The email ID
}
```

##### get_automation_queue

Get the automation email queue.

```typescript
{
  workflow_id: string; // Required: The workflow ID
  email_id: string; // Required: The email ID
}
```

#### List Management

##### list_lists

List all lists in your Mailchimp account.

```typescript
// No parameters required
```

##### get_list

Get details of a specific list.

```typescript
{
  list_id: string; // Required: The list ID
}
```

#### Campaign Management

##### list_campaigns

List campaigns, newest first, with `id`, `type`, `status`, `title`, `subject_line`,
`create_time` and `send_time`. Results are paged and the response reports `total_items`,
`count`, `offset` and `returned`. Filter by `status` to find, for example, the campaigns
armed for a future send (`status: "schedule"`) — the ones `unschedule_campaign` can cancel.

```typescript
{
  count?: number;  // Optional: default 100, max 1000
  offset?: number; // Optional: default 0
  status?: "save" | "paused" | "schedule" | "sending" | "sent"; // Optional
}
```

Only the listed fields are requested from Mailchimp, which for a 2400-campaign account cuts
the call from ~3.6 MB / 30 s to ~275 KB / 2 s. `list_members`, `list_segments` and
`list_campaign_reports` do the same — measured against a real account, a default page went
from 42 s / 4.1 MB, 25 s and 60 s / 7.7 MB respectively to about a second each.

##### get_campaign

Get details of a specific campaign.

```typescript
{
  campaign_id: string; // Required: The campaign ID
}
```

#### Campaign Creation & Scheduling

Write tools for managing campaign drafts. There is deliberately **no immediate-send tool**: `schedule_campaign` is the only path to a real audience send, and it can be cancelled with `unschedule_campaign` until the send time.

##### create_campaign

Create a new draft campaign (status `save`). Nothing is sent. Pass `subject_line_b` to create an A/B (variate) subject-line test instead of a regular campaign.

```typescript
{
  list_id: string; // Required: Audience/list ID (from list_lists)
  subject_line: string; // Required: Email subject line (variant A in A/B mode)
  from_name: string; // Required: Sender name
  reply_to: string; // Required: Reply-to address (verified domain)
  title?: string; // Optional: Internal campaign title
  preview_text?: string; // Optional: Inbox preview/preheader text
  type?: "regular" | "plaintext"; // Optional: default "regular"; ignored with subject_line_b
  saved_segment_id?: number; // Optional: narrow recipients to a saved segment
  // A/B (variate) subject-line test:
  subject_line_b?: string; // Variant B subject — presence makes the campaign variate
  test_size?: number; // % of audience for the test (10-100, default 25)
  winner_criteria?: "opens" | "clicks" | "manual" | "total_revenue"; // default "opens"
  wait_time?: number; // Minutes before sending the winner (whole hours, default 240)
}
```

##### update_campaign_settings

Update settings of an unsent campaign. Only the provided fields are changed.

```typescript
{
  campaign_id: string; // Required: The campaign ID
  subject_line?: string; // Optional
  preview_text?: string; // Optional
  title?: string; // Optional
  from_name?: string; // Optional
  reply_to?: string; // Optional
}
```

##### set_campaign_content

Set the email body of a draft campaign. Provide either `html` or `template_id`, not both.

```typescript
{
  campaign_id: string; // Required: The campaign ID
  html?: string; // Raw HTML for the email body
  plain_text?: string; // Optional plaintext alternative (only with html)
  template_id?: number; // Template to use instead of raw html
}
```

##### send_test_email

Send a test/preview to specific addresses only — the audience is not contacted. Regular/plaintext campaigns only: the API rejects A/B (variate) campaigns (preview those in the Mailchimp UI).

```typescript
{
  campaign_id: string; // Required: The campaign ID
  test_emails: string[]; // Required: Addresses to receive the test
  send_type?: "html" | "plaintext"; // Optional: default "html"
}
```

##### schedule_campaign

Schedule a **real send** to the campaign's full audience. `schedule_time` must be ISO 8601 UTC, in the future, on a quarter-hour boundary (:00, :15, :30, :45). Reversible with `unschedule_campaign` until the send time.

The campaign is read back after the call, so the result includes the resulting `status` and `send_time`.

```typescript
{
  campaign_id: string; // Required: The campaign ID
  schedule_time: string; // Required: e.g. "2026-07-15T16:15:00+00:00"
}
```

##### unschedule_campaign

Cancel a scheduled send; the campaign ends up in `paused` status and can be re-scheduled or deleted. Also required before re-scheduling an already scheduled campaign to a new time. Safe to call on a campaign that was not scheduled.

Mailchimp answers `204 No Content` either way, so the campaign is read back and the result carries the proof that the send is cancelled:

```json
{ "success": true, "action": "unschedule", "campaign_id": "...", "status": "paused", "send_time": null }
```

```typescript
{
  campaign_id: string; // Required: The campaign ID
}
```

##### delete_campaign

**Permanently and irreversibly** delete a campaign. Only works on unsent campaigns; scheduled campaigns must be unscheduled first.

```typescript
{
  campaign_id: string; // Required: The campaign ID to delete
}
```

#### Member Management

##### list_members

List members of an audience, newest signups first. Paged, with `total_items`, `count`,
`offset` and `returned` in the response.

```typescript
{
  list_id: string; // Required: The list ID
  count?: number;  // Optional: default 100, max 1000
  offset?: number; // Optional: default 0
}
```

##### get_member

Get details of a specific member.

```typescript
{
  list_id: string; // Required: The list ID
  subscriber_hash: string; // Required: The subscriber hash
}
```

#### Segment Management

##### list_segments

List the segments of an audience. Paged, with `total_items`, `count`, `offset` and
`returned` in the response.

```typescript
{
  list_id: string; // Required: The list ID
  count?: number;  // Optional: default 100, max 1000
  offset?: number; // Optional: default 0
}
```

##### get_segment

Get details of a specific segment.

```typescript
{
  list_id: string; // Required: The list ID
  segment_id: number; // Required: The segment ID
}
```

#### Template Management

##### list_templates

List all templates in your Mailchimp account.

```typescript
// No parameters required
```

##### get_template

Get details of a specific template.

```typescript
{
  template_id: number; // Required: The template ID
}
```

#### Reports and Analytics

##### get_automation_report

Get automation report data.

```typescript
{
  workflow_id: string; // Required: The workflow ID
}
```

##### get_automation_email_report

Get automation email report data.

```typescript
{
  workflow_id: string; // Required: The workflow ID
  email_id: string; // Required: The email ID
}
```

##### get_subscriber_activity

Get subscriber activity for an automation email.

```typescript
{
  workflow_id: string; // Required: The workflow ID
  email_id: string; // Required: The email ID
  subscriber_hash: string; // Required: The subscriber hash
}
```

##### list_campaign_reports

List campaign reports (aggregate stats per sent campaign), newest send first. Paged, with
`total_items`, `count`, `offset` and `returned` in the response.

```typescript
{
  count?: number;  // Optional: default 100, max 1000
  offset?: number; // Optional: default 0
}
```

##### get_campaign_report

Get detailed report for a specific campaign.

```typescript
{
  campaign_id: string; // Required: The campaign ID
}
```

#### Account Information

##### get_account

Get account information.

```typescript
// No parameters required
```

#### Folder Management

##### list_folders

List all campaign folders.

```typescript
// No parameters required
```

##### get_folder

Get details of a specific folder.

```typescript
{
  folder_id: string; // Required: The folder ID
}
```

#### File Manager

##### list_files

List all files in the File Manager.

```typescript
// No parameters required
```

##### get_file

Get details of a specific file.

```typescript
{
  file_id: string; // Required: The file ID
}
```

#### Landing Pages

##### list_landing_pages

List all landing pages.

```typescript
// No parameters required
```

##### get_landing_page

Get details of a specific landing page.

```typescript
{
  page_id: string; // Required: The landing page ID
}
```

#### E-commerce

##### list_stores

List all e-commerce stores.

```typescript
// No parameters required
```

##### get_store

Get details of a specific store.

```typescript
{
  store_id: string; // Required: The store ID
}
```

##### list_products

List all products in a store.

```typescript
{
  store_id: string; // Required: The store ID
}
```

##### get_product

Get details of a specific product.

```typescript
{
  store_id: string; // Required: The store ID
  product_id: string; // Required: The product ID
}
```

##### list_orders

List all orders in a store.

```typescript
{
  store_id: string; // Required: The store ID
}
```

##### get_order

Get details of a specific order.

```typescript
{
  store_id: string; // Required: The store ID
  order_id: string; // Required: The order ID
}
```

#### Conversations

##### list_conversations

List all conversations.

```typescript
// No parameters required
```

##### get_conversation

Get details of a specific conversation.

```typescript
{
  conversation_id: string; // Required: The conversation ID
}
```

#### Merge Fields

##### list_merge_fields

List all merge fields in a specific list.

```typescript
{
  list_id: string; // Required: The list ID
}
```

##### get_merge_field

Get details of a specific merge field.

```typescript
{
  list_id: string; // Required: The list ID
  merge_field_id: number; // Required: The merge field ID
}
```

## Development

### Building

```bash
npm run build
```

### Testing

```bash
npm test
```

### Development Mode

```bash
npm run watch
```

### Inspector

```bash
npm run inspector
```

## API Reference

This MCP server implements read operations plus campaign creation/scheduling write operations from the Mailchimp Marketing API v3. For detailed API documentation, visit:
https://mailchimp.com/developer/marketing/api/

## License

This project is licensed under the MIT License.
