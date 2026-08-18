import { MailchimpService } from "../services/mailchimp.js";
import {
  CampaignCreatePayload,
  CampaignSettingsUpdate,
  CampaignContentPayload,
} from "../types/index.js";

export const getToolDefinitions = (service: MailchimpService) => [
  {
    name: "list_automations",
    description: "List all automations in your Mailchimp account",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_automation",
    description: "Get details of a specific automation by workflow ID",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
      },
      required: ["workflow_id"],
    },
  },
  {
    name: "list_automation_emails",
    description: "List all emails in an automation",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
      },
      required: ["workflow_id"],
    },
  },
  {
    name: "get_automation_email",
    description: "Get details of a specific email in an automation",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
        email_id: {
          type: "string",
          description: "The email ID within the automation",
        },
      },
      required: ["workflow_id", "email_id"],
    },
  },
  {
    name: "list_automation_subscribers",
    description: "List subscribers in an automation email queue",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
        email_id: {
          type: "string",
          description: "The email ID within the automation",
        },
      },
      required: ["workflow_id", "email_id"],
    },
  },
  {
    name: "get_automation_queue",
    description: "Get the automation email queue",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
        email_id: {
          type: "string",
          description: "The email ID within the automation",
        },
      },
      required: ["workflow_id", "email_id"],
    },
  },
  {
    name: "list_lists",
    description:
      "List all lists in your Mailchimp account (for automation recipients)",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_list",
    description: "Get details of a specific list",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
      },
      required: ["list_id"],
    },
  },
  {
    name: "get_automation_report",
    description: "Get automation report data",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
      },
      required: ["workflow_id"],
    },
  },
  {
    name: "get_automation_email_report",
    description: "Get automation email report data",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
        email_id: {
          type: "string",
          description: "The email ID within the automation",
        },
      },
      required: ["workflow_id", "email_id"],
    },
  },
  {
    name: "get_subscriber_activity",
    description: "Get subscriber activity for an automation email",
    inputSchema: {
      type: "object",
      properties: {
        workflow_id: {
          type: "string",
          description: "The workflow ID of the automation",
        },
        email_id: {
          type: "string",
          description: "The email ID within the automation",
        },
        subscriber_hash: {
          type: "string",
          description: "The subscriber hash",
        },
      },
      required: ["workflow_id", "email_id", "subscriber_hash"],
    },
  },
  // Campaign Management
  {
    name: "list_campaigns",
    description:
      "List campaigns in your Mailchimp account, newest first. Returns id, type, status, title, subject line and send_time for each. Accounts can hold thousands of campaigns, so results are paged: count defaults to 100 (max 1000) with offset for the next page, and total_items reports how many match. Use status to narrow the search — status 'schedule' lists exactly the campaigns armed for a future send (the ones unschedule_campaign can cancel).",
    inputSchema: {
      type: "object",
      properties: {
        count: {
          type: "number",
          description: "Number of campaigns to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of campaigns to skip, for paging (default 0)",
        },
        status: {
          type: "string",
          enum: ["save", "paused", "schedule", "sending", "sent"],
          description:
            "Only return campaigns in this status: 'save' (draft), 'paused' (unscheduled), 'schedule' (armed for a future send), 'sending', 'sent'",
        },
      },
      required: [],
    },
  },
  {
    name: "get_campaign",
    description: "Get details of a specific campaign",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: {
          type: "string",
          description: "The campaign ID",
        },
      },
      required: ["campaign_id"],
    },
  },
  // Member Management
  {
    name: "list_members",
    description:
      "List members of an audience, newest signups first, with id, email, status, rating and last_changed. Audiences can hold tens of thousands of members, so results are paged: count defaults to 100 (max 1000) with offset for the next page, and total_items reports the audience size.",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
        count: {
          type: "number",
          description: "Number of items to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of items to skip, for paging (default 0)",
        },
      },
      required: ["list_id"],
    },
  },
  {
    name: "get_member",
    description: "Get details of a specific member",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
        subscriber_hash: {
          type: "string",
          description: "The subscriber hash",
        },
      },
      required: ["list_id", "subscriber_hash"],
    },
  },
  // Segment Management
  {
    name: "list_segments",
    description:
      "List the segments of an audience. Paged: count defaults to 100 (max 1000) with offset, and total_items reports how many segments exist.",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
        count: {
          type: "number",
          description: "Number of items to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of items to skip, for paging (default 0)",
        },
      },
      required: ["list_id"],
    },
  },
  {
    name: "get_segment",
    description: "Get details of a specific segment",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
        segment_id: {
          type: "number",
          description: "The segment ID",
        },
      },
      required: ["list_id", "segment_id"],
    },
  },
  // Template Management
  {
    name: "list_templates",
    description: "List all templates in your Mailchimp account",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_template",
    description: "Get details of a specific template",
    inputSchema: {
      type: "object",
      properties: {
        template_id: {
          type: "number",
          description: "The template ID",
        },
      },
      required: ["template_id"],
    },
  },
  // Campaign Reports
  {
    name: "list_campaign_reports",
    description:
      "List campaign reports (aggregate stats per sent campaign), newest send first. Accounts accumulate thousands of these, so results are paged: count defaults to 100 (max 1000) with offset for the next page, and total_items reports the full count. For one campaign's report use get_campaign_report.",
    inputSchema: {
      type: "object",
      properties: {
        count: {
          type: "number",
          description: "Number of items to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of items to skip, for paging (default 0)",
        },
      },
      required: [],
    },
  },
  {
    name: "get_campaign_report",
    description: "Get detailed report for a specific campaign",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: {
          type: "string",
          description: "The campaign ID",
        },
      },
      required: ["campaign_id"],
    },
  },
  // Account Information
  {
    name: "get_account",
    description: "Get account information",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  // Folder Management
  {
    name: "list_folders",
    description: "List all campaign folders",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_folder",
    description: "Get details of a specific folder",
    inputSchema: {
      type: "object",
      properties: {
        folder_id: {
          type: "string",
          description: "The folder ID",
        },
      },
      required: ["folder_id"],
    },
  },
  // Merge Fields
  {
    name: "list_merge_fields",
    description: "List all merge fields in a specific list",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
      },
      required: ["list_id"],
    },
  },
  {
    name: "get_merge_field",
    description: "Get details of a specific merge field",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description: "The list ID",
        },
        merge_field_id: {
          type: "number",
          description: "The merge field ID",
        },
      },
      required: ["list_id", "merge_field_id"],
    },
  },
  // File Manager
  {
    name: "list_files",
    description: "List all files in the File Manager",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_file",
    description: "Get details of a specific file",
    inputSchema: {
      type: "object",
      properties: {
        file_id: {
          type: "string",
          description: "The file ID",
        },
      },
      required: ["file_id"],
    },
  },
  // Landing Pages
  {
    name: "list_landing_pages",
    description: "List all landing pages",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_landing_page",
    description: "Get details of a specific landing page",
    inputSchema: {
      type: "object",
      properties: {
        page_id: {
          type: "string",
          description: "The landing page ID",
        },
      },
      required: ["page_id"],
    },
  },
  // E-commerce Stores
  {
    name: "list_stores",
    description: "List all e-commerce stores",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_store",
    description: "Get details of a specific store",
    inputSchema: {
      type: "object",
      properties: {
        store_id: {
          type: "string",
          description: "The store ID",
        },
      },
      required: ["store_id"],
    },
  },
  // E-commerce Products
  {
    name: "list_products",
    description: "List all products in a store",
    inputSchema: {
      type: "object",
      properties: {
        store_id: {
          type: "string",
          description: "The store ID",
        },
      },
      required: ["store_id"],
    },
  },
  {
    name: "get_product",
    description: "Get details of a specific product",
    inputSchema: {
      type: "object",
      properties: {
        store_id: {
          type: "string",
          description: "The store ID",
        },
        product_id: {
          type: "string",
          description: "The product ID",
        },
      },
      required: ["store_id", "product_id"],
    },
  },
  // E-commerce Orders
  {
    name: "list_orders",
    description: "List all orders in a store",
    inputSchema: {
      type: "object",
      properties: {
        store_id: {
          type: "string",
          description: "The store ID",
        },
      },
      required: ["store_id"],
    },
  },
  {
    name: "get_order",
    description: "Get details of a specific order",
    inputSchema: {
      type: "object",
      properties: {
        store_id: {
          type: "string",
          description: "The store ID",
        },
        order_id: {
          type: "string",
          description: "The order ID",
        },
      },
      required: ["store_id", "order_id"],
    },
  },
  // Conversations
  {
    name: "list_conversations",
    description: "List all conversations",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "get_conversation",
    description: "Get details of a specific conversation",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: {
          type: "string",
          description: "The conversation ID",
        },
      },
      required: ["conversation_id"],
    },
  },
  // Campaign Analytics (Reports API) — person/link level detail
  {
    name: "get_click_details",
    description:
      "Get the list of links in a sent campaign with their total and unique click counts. Use the returned link 'id' with list_link_clickers to see who clicked a specific link. Note: for A/B (variate) campaigns this returns empty for the parent id — call get_campaign first and use variate_settings.winning_campaign_id (or a combination child id) instead.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "list_link_clickers",
    description:
      "List the specific members who clicked a given link in a campaign. Get link_id from get_click_details first.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        link_id: {
          type: "string",
          description: "The link ID from get_click_details",
        },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id", "link_id"],
    },
  },
  {
    name: "get_open_details",
    description:
      "List the members who opened a campaign and how many times each opened it. Note: for A/B (variate) campaigns this returns empty for the parent id — call get_campaign first and use variate_settings.winning_campaign_id (or a combination child id) instead.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "list_email_activity",
    description:
      "Get a per-subscriber activity timeline for a campaign (opens, clicks with URL, and bounces, each with a timestamp).",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "get_member_email_activity",
    description:
      "Get the activity timeline (opens, clicks, bounces) for a single subscriber in a campaign.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        subscriber_hash: {
          type: "string",
          description:
            "The MD5 hash of the lowercase subscriber email address",
        },
      },
      required: ["campaign_id", "subscriber_hash"],
    },
  },
  {
    name: "get_report_locations",
    description: "Get the top open locations (geography) for a campaign.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "get_domain_performance",
    description:
      "Get campaign performance statistics broken down by recipient email domain (e.g. gmail.com, outlook.com).",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "list_sent_to",
    description:
      "List the recipients a campaign was sent to along with their open/click status.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "list_unsubscribed",
    description: "List members who unsubscribed from a specific campaign.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "list_abuse_reports",
    description: "List spam/abuse complaints filed against a campaign.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "get_advice",
    description:
      "Get Mailchimp's automated advice/feedback based on a campaign's statistics.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "get_ecommerce_product_activity",
    description:
      "Get e-commerce revenue and product activity generated by a campaign (requires a connected store).",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        count: {
          type: "number",
          description: "Number of records to return (default 100, max 1000)",
        },
        offset: {
          type: "number",
          description: "Number of records to skip for pagination (default 0)",
        },
      },
      required: ["campaign_id"],
    },
  },
  // Campaign Creation & Scheduling (write operations)
  {
    name: "create_campaign",
    description:
      "Create a new DRAFT campaign (status 'save'). Nothing is sent. Workflow: create_campaign → set_campaign_content → send_test_email → schedule_campaign. Recipients are an audience (list_id from list_lists), optionally narrowed to a saved segment. To create an A/B (variate) subject-line test, also pass subject_line_b: subject_line becomes variant A, and optionally tune test_size, winner_criteria and wait_time.",
    inputSchema: {
      type: "object",
      properties: {
        list_id: {
          type: "string",
          description:
            "Audience/list ID the campaign will be sent to (from list_lists)",
        },
        subject_line: { type: "string", description: "Email subject line" },
        from_name: {
          type: "string",
          description: "Sender name shown in the inbox",
        },
        reply_to: {
          type: "string",
          description:
            "Reply-to email address (must be a verified domain in Mailchimp)",
        },
        title: {
          type: "string",
          description:
            "Internal campaign title shown in the Mailchimp UI (defaults to subject line if omitted)",
        },
        preview_text: {
          type: "string",
          description: "Inbox preview/preheader text",
        },
        type: {
          type: "string",
          enum: ["regular", "plaintext"],
          description:
            "Campaign type (default 'regular'). Ignored when subject_line_b is provided (the campaign becomes 'variate'). Other Mailchimp types (rss) are not supported by this tool.",
        },
        saved_segment_id: {
          type: "number",
          description:
            "Optional saved segment ID (from list_segments) to narrow the recipients within the list",
        },
        subject_line_b: {
          type: "string",
          description:
            "If provided, creates an A/B (variate) campaign: subject_line is variant A and this is variant B. Mailchimp sends both to a test slice of the audience, then the winner to the rest.",
        },
        test_size: {
          type: "number",
          description:
            "A/B only: percentage of the audience used for the test, split between variants (10-100, default 25)",
        },
        winner_criteria: {
          type: "string",
          enum: ["opens", "clicks", "manual", "total_revenue"],
          description:
            "A/B only: how the winning variant is chosen (default 'opens'). 'manual' means you pick the winner yourself in Mailchimp.",
        },
        wait_time: {
          type: "number",
          description:
            "A/B only: minutes to wait after the test before sending the winner to the rest, in whole hours (60-10080, default 240 = 4 hours)",
        },
      },
      required: ["list_id", "subject_line", "from_name", "reply_to"],
    },
  },
  {
    name: "update_campaign_settings",
    description:
      "Update settings of an existing unsent campaign (subject line, from name, reply-to, title, preview text). Only the provided fields are changed. Does not send anything.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        subject_line: { type: "string", description: "New subject line" },
        preview_text: {
          type: "string",
          description: "New preview/preheader text",
        },
        title: { type: "string", description: "New internal title" },
        from_name: { type: "string", description: "New sender name" },
        reply_to: {
          type: "string",
          description: "New reply-to email address",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "set_campaign_content",
    description:
      "Set the email body of a draft campaign. Provide EITHER html (full HTML document or fragment) OR template_id (from list_templates), not both. Optional plain_text sets the plaintext alternative alongside html.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        html: { type: "string", description: "Raw HTML for the email body" },
        plain_text: {
          type: "string",
          description:
            "Optional plain-text version (only with html; Mailchimp auto-generates one if omitted)",
        },
        template_id: {
          type: "number",
          description: "ID of an existing template to use instead of raw html",
        },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "send_test_email",
    description:
      "Send a test/preview of a campaign to specific email addresses ONLY — the audience is not contacted. The campaign must have content set first. Only works for regular/plaintext campaigns: the Mailchimp API rejects A/B (variate) campaigns with 400 ('You can only test rss, regular or plaintext campaigns') — preview those in the Mailchimp UI instead.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        test_emails: {
          type: "array",
          items: { type: "string" },
          description: "Email addresses to receive the test",
        },
        send_type: {
          type: "string",
          enum: ["html", "plaintext"],
          description: "Test format (default 'html')",
        },
      },
      required: ["campaign_id", "test_emails"],
    },
  },
  {
    name: "schedule_campaign",
    description:
      "Schedule a campaign for a REAL send to its full audience at the given time — this arms an actual send. schedule_time must be ISO 8601 in UTC (e.g. '2026-07-15T16:15:00+00:00'), in the future, and on a quarter-hour boundary (:00, :15, :30 or :45). Requires a paid Mailchimp plan and a campaign that passes Mailchimp's send checklist (recipients + content set). Reversible with unschedule_campaign any time before the send time. The result includes the campaign's status and send_time read back from Mailchimp, so a 'status':'schedule' confirms the send is armed.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
        schedule_time: {
          type: "string",
          description:
            "UTC ISO 8601 datetime on a 15-minute boundary, e.g. '2026-07-15T16:15:00+00:00'",
        },
      },
      required: ["campaign_id", "schedule_time"],
    },
  },
  {
    name: "unschedule_campaign",
    description:
      "Cancel a scheduled campaign send before it goes out. No emails are sent; the campaign ends up in 'paused' status and can be re-scheduled with schedule_campaign or deleted. Also required before re-scheduling an already scheduled campaign to a new time. Safe to call even if the campaign was not scheduled. The result includes the campaign's status and send_time read back from Mailchimp: 'status':'paused' with 'send_time':null confirms the send is cancelled.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: { type: "string", description: "The campaign ID" },
      },
      required: ["campaign_id"],
    },
  },
  {
    name: "delete_campaign",
    description:
      "PERMANENTLY delete a campaign from Mailchimp. This is IRREVERSIBLE — confirm with the user before calling. Only works on campaigns that have not been sent; scheduled campaigns must be unscheduled first.",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: {
          type: "string",
          description: "The campaign ID to permanently delete",
        },
      },
      required: ["campaign_id"],
    },
  },
];

// Paging shared by the list tools: Mailchimp caps a page at 1000 items, and a
// default of 100 keeps responses small enough for the client to handle.
const pageArgs = (args: any): { count: number; offset: number } => ({
  count: Math.min(args?.count ?? 100, 1000),
  offset: args?.offset ?? 0,
});

// After a schedule/unschedule the campaign is read back so the answer carries
// the resulting status instead of just "the API returned 204". A failure here
// must not mask a write that already succeeded, so it is reported inline.
const verifyCampaignState = async (
  service: MailchimpService,
  campaignId: string
): Promise<Record<string, unknown>> => {
  try {
    const campaign: any = await service.getCampaign(campaignId);
    const sendTime =
      campaign?.send_time && !String(campaign.send_time).startsWith("-")
        ? campaign.send_time
        : null;
    return { status: campaign?.status, send_time: sendTime };
  } catch (error: any) {
    return {
      verification_warning: `Action was accepted but reading the campaign back failed: ${
        error?.message || error
      }`,
    };
  }
};

export const handleToolCall = async (
  service: MailchimpService,
  name: string,
  args: any
) => {
  switch (name) {
    case "list_automations":
      const automations = await service.listAutomations();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              automations.automations.map((a) => ({
                id: a.id,
                name: a.name,
                status: a.status,
                type: a.type,
                create_time: a.create_time,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_automation":
      const automation = await service.getAutomation(args.workflow_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(automation, null, 2),
          },
        ],
      };

    case "list_automation_emails":
      const emails = await service.listAutomationEmails(args.workflow_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              emails.emails.map((e) => ({
                id: e.id,
                position: e.position,
                status: e.status,
                subject_line: e.settings.subject_line,
                emails_sent: e.emails_sent,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_automation_email":
      const email = await service.getAutomationEmail(
        args.workflow_id,
        args.email_id
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(email, null, 2),
          },
        ],
      };

    case "list_automation_subscribers":
      const subscribers = await service.listAutomationSubscribers(
        args.workflow_id,
        args.email_id
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              subscribers.subscribers.map((s) => ({
                email_address: s.email_address,
                status: s.status,
                merge_fields: s.merge_fields,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_automation_queue":
      const queue = await service.getAutomationQueue(
        args.workflow_id,
        args.email_id
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(queue, null, 2),
          },
        ],
      };

    case "list_lists":
      const lists = await service.listLists();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              lists.lists.map((l) => ({
                id: l.id,
                name: l.name,
                member_count: l.stats.member_count,
                date_created: l.date_created,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_list":
      const list = await service.getList(args.list_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(list, null, 2),
          },
        ],
      };

    case "get_automation_report":
      const report = await service.getAutomationReport(args.workflow_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(report, null, 2),
          },
        ],
      };

    case "get_automation_email_report":
      const emailReport = await service.getAutomationEmailReport(
        args.workflow_id,
        args.email_id
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(emailReport, null, 2),
          },
        ],
      };

    case "get_subscriber_activity":
      const activity = await service.getSubscriberActivity(
        args.workflow_id,
        args.email_id,
        args.subscriber_hash
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(activity, null, 2),
          },
        ],
      };

    // Campaign Management
    case "list_campaigns": {
      const count = Math.min(args?.count ?? 100, 1000);
      const offset = args?.offset ?? 0;
      const campaigns = await service.listCampaigns({
        count,
        offset,
        status: args?.status,
      });
      const returned = campaigns.campaigns || [];
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                total_items: campaigns.total_items,
                count,
                offset,
                ...(args?.status ? { status_filter: args.status } : {}),
                returned: returned.length,
                campaigns: returned.map((c: any) => ({
                  id: c.id,
                  type: c.type,
                  status: c.status,
                  title: c.settings?.title,
                  subject_line: c.settings?.subject_line,
                  create_time: c.create_time,
                  // Mailchimp returns a placeholder date for campaigns with no
                  // send scheduled; report those as null.
                  send_time:
                    c.send_time && !String(c.send_time).startsWith("-")
                      ? c.send_time
                      : null,
                })),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "get_campaign":
      const campaign = await service.getCampaign(args.campaign_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(campaign, null, 2),
          },
        ],
      };

    // Member Management
    case "list_members": {
      const page = pageArgs(args);
      const members = await service.listMembers(args.list_id, page);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                total_items: members.total_items,
                ...page,
                returned: (members.members || []).length,
                members: (members.members || []).map((m) => ({
                  id: m.id,
                  email_address: m.email_address,
                  status: m.status,
                  member_rating: m.member_rating,
                  last_changed: m.last_changed,
                })),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "get_member":
      const member = await service.getMember(
        args.list_id,
        args.subscriber_hash
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(member, null, 2),
          },
        ],
      };

    // Segment Management
    case "list_segments": {
      const page = pageArgs(args);
      const segments = await service.listSegments(args.list_id, page);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                total_items: segments.total_items,
                ...page,
                returned: (segments.segments || []).length,
                segments: (segments.segments || []).map((s) => ({
                  id: s.id,
                  name: s.name,
                  member_count: s.member_count,
                  type: s.type,
                  created_at: s.created_at,
                })),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "get_segment":
      const segment = await service.getSegment(args.list_id, args.segment_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(segment, null, 2),
          },
        ],
      };

    // Template Management
    case "list_templates":
      const templates = await service.listTemplates();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              templates.templates.map((t) => ({
                id: t.id,
                name: t.name,
                type: t.type,
                drag_and_drop: t.drag_and_drop,
                responsive: t.responsive,
                active: t.active,
                date_created: t.date_created,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_template":
      const template = await service.getTemplate(args.template_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(template, null, 2),
          },
        ],
      };

    // Campaign Reports
    case "list_campaign_reports": {
      const page = pageArgs(args);
      const campaignReports = await service.listCampaignReports(page);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                total_items: campaignReports.total_items,
                ...page,
                returned: (campaignReports.reports || []).length,
                reports: (campaignReports.reports || []).map((r) => ({
                  id: r.id,
                  campaign_title: r.campaign_title,
                  type: r.type,
                  emails_sent: r.emails_sent,
                  send_time: r.send_time,
                  opens: r.opens,
                  clicks: r.clicks,
                })),
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "get_campaign_report":
      const campaignReport = await service.getCampaignReport(args.campaign_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(campaignReport, null, 2),
          },
        ],
      };

    // Account Information
    case "get_account":
      const account = await service.getAccount();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(account, null, 2),
          },
        ],
      };

    // Folder Management
    case "list_folders":
      const folders = await service.listFolders();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              folders.folders.map((f) => ({
                id: f.id,
                name: f.name,
                count: f.count,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_folder":
      const folder = await service.getFolder(args.folder_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(folder, null, 2),
          },
        ],
      };

    // Merge Fields
    case "list_merge_fields":
      const mergeFields = await service.listMergeFields(args.list_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              mergeFields.merge_fields.map((mf) => ({
                id: mf.id,
                name: mf.name,
                type: mf.type,
                required: mf.required,
                public: mf.public,
                display_order: mf.display_order,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_merge_field":
      const mergeField = await service.getMergeField(
        args.list_id,
        args.merge_field_id
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(mergeField, null, 2),
          },
        ],
      };

    // File Manager
    case "list_files":
      const files = await service.listFiles();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              files.files.map((f) => ({
                id: f.id,
                name: f.name,
                size: f.size,
                created_at: f.created_at,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_file":
      const file = await service.getFile(args.file_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(file, null, 2),
          },
        ],
      };

    // Landing Pages
    case "list_landing_pages":
      const landingPages = await service.listLandingPages();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              landingPages.landing_pages.map((lp) => ({
                id: lp.id,
                name: lp.name,
                type: lp.type,
                created_at: lp.created_at,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_landing_page":
      const landingPage = await service.getLandingPage(args.page_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(landingPage, null, 2),
          },
        ],
      };

    // E-commerce Stores
    case "list_stores":
      const stores = await service.listStores();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              stores.stores.map((s) => ({
                id: s.id,
                name: s.name,
                domain: s.domain,
                created_at: s.created_at,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_store":
      const store = await service.getStore(args.store_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(store, null, 2),
          },
        ],
      };

    // E-commerce Products
    case "list_products":
      const products = await service.listProducts(args.store_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              products.products.map((p) => ({
                id: p.id,
                title: p.title,
                type: p.type,
                vendor: p.vendor,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_product":
      const product = await service.getProduct(args.store_id, args.product_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(product, null, 2),
          },
        ],
      };

    // E-commerce Orders
    case "list_orders":
      const orders = await service.listOrders(args.store_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              orders.orders.map((o) => ({
                id: o.id,
                order_total: o.order_total,
                currency_code: o.currency_code,
                financial_status: o.financial_status,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_order":
      const order = await service.getOrder(args.store_id, args.order_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(order, null, 2),
          },
        ],
      };

    // Conversations
    case "list_conversations":
      const conversations = await service.listConversations();
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              conversations.conversations.map((c) => ({
                id: c.id,
                subject: c.subject,
                from_email: c.from_email,
                timestamp: c.timestamp,
              })),
              null,
              2
            ),
          },
        ],
      };

    case "get_conversation":
      const conversation = await service.getConversation(args.conversation_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(conversation, null, 2),
          },
        ],
      };

    // Campaign Analytics (Reports API)
    case "get_click_details": {
      const data = await service.getClickDetails(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "list_link_clickers": {
      const data = await service.getLinkClickers(
        args.campaign_id,
        args.link_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_open_details": {
      const data = await service.getOpenDetails(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "list_email_activity": {
      const data = await service.getEmailActivity(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_member_email_activity": {
      const data = await service.getMemberEmailActivity(
        args.campaign_id,
        args.subscriber_hash
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_report_locations": {
      const data = await service.getReportLocations(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_domain_performance": {
      const data = await service.getDomainPerformance(args.campaign_id);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "list_sent_to": {
      const data = await service.getSentTo(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "list_unsubscribed": {
      const data = await service.getUnsubscribed(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "list_abuse_reports": {
      const data = await service.getAbuseReports(args.campaign_id);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_advice": {
      const data = await service.getAdvice(args.campaign_id);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "get_ecommerce_product_activity": {
      const data = await service.getEcommerceProductActivity(
        args.campaign_id,
        args.count,
        args.offset
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    // Campaign Creation & Scheduling (write operations)
    case "create_campaign": {
      const isVariate = args.subject_line_b !== undefined;
      if (!isVariate) {
        for (const abOnly of ["test_size", "winner_criteria", "wait_time"]) {
          if (args[abOnly] !== undefined) {
            throw new Error(
              `${abOnly} only applies to A/B campaigns — provide subject_line_b to create one`
            );
          }
        }
      }
      if (isVariate && args.type === "plaintext") {
        throw new Error(
          "A/B (variate) campaigns cannot be plaintext — omit type or use 'regular'"
        );
      }
      const payload: CampaignCreatePayload = {
        type: isVariate ? "variate" : args.type || "regular",
        recipients: {
          list_id: args.list_id,
          ...(args.saved_segment_id !== undefined
            ? { segment_opts: { saved_segment_id: args.saved_segment_id } }
            : {}),
        },
        settings: {
          // Variate campaigns take their subject lines from
          // variate_settings.subject_lines, not settings.subject_line.
          ...(isVariate ? {} : { subject_line: args.subject_line }),
          from_name: args.from_name,
          reply_to: args.reply_to,
          ...(args.title !== undefined ? { title: args.title } : {}),
          ...(args.preview_text !== undefined
            ? { preview_text: args.preview_text }
            : {}),
        },
        ...(isVariate
          ? {
              variate_settings: {
                winner_criteria: args.winner_criteria || "opens",
                test_size: args.test_size ?? 25,
                wait_time: args.wait_time ?? 240,
                subject_lines: [args.subject_line, args.subject_line_b],
              },
            }
          : {}),
      };
      const data = await service.createCampaign(payload);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "update_campaign_settings": {
      const settings: CampaignSettingsUpdate = {};
      for (const key of [
        "subject_line",
        "preview_text",
        "title",
        "from_name",
        "reply_to",
      ] as const) {
        if (args[key] !== undefined) settings[key] = args[key];
      }
      if (Object.keys(settings).length === 0) {
        throw new Error(
          "Provide at least one setting to update (subject_line, preview_text, title, from_name, reply_to)"
        );
      }
      const data = await service.updateCampaignSettings(
        args.campaign_id,
        settings
      );
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "set_campaign_content": {
      if (!args.html && args.template_id === undefined) {
        throw new Error("Provide either html or template_id");
      }
      if (args.html && args.template_id !== undefined) {
        throw new Error("Provide only one of html or template_id, not both");
      }
      const content: CampaignContentPayload = args.html
        ? {
            html: args.html,
            ...(args.plain_text ? { plain_text: args.plain_text } : {}),
          }
        : { template: { id: args.template_id } };
      const data = await service.setCampaignContent(args.campaign_id, content);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }

    case "send_test_email": {
      await service.sendTestEmail(
        args.campaign_id,
        args.test_emails,
        args.send_type || "html"
      );
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                action: "send_test_email",
                campaign_id: args.campaign_id,
                test_emails: args.test_emails,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "schedule_campaign": {
      await service.scheduleCampaign(args.campaign_id, args.schedule_time);
      // Read the campaign back so the caller sees the status Mailchimp
      // actually settled on instead of trusting a bare 204.
      const after = await verifyCampaignState(service, args.campaign_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                action: "schedule",
                campaign_id: args.campaign_id,
                schedule_time: args.schedule_time,
                ...after,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "unschedule_campaign": {
      await service.unscheduleCampaign(args.campaign_id);
      // Mailchimp answers 204 even for a campaign that was not scheduled, so
      // read the campaign back: status 'paused' with no send_time is the proof
      // that the send is really cancelled.
      const after = await verifyCampaignState(service, args.campaign_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                action: "unschedule",
                campaign_id: args.campaign_id,
                ...after,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    case "delete_campaign": {
      await service.deleteCampaign(args.campaign_id);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { success: true, action: "delete", campaign_id: args.campaign_id },
              null,
              2
            ),
          },
        ],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
};
