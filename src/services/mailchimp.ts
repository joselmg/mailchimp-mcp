import {
  MailchimpAutomation,
  MailchimpAutomationEmail,
  MailchimpAutomationSubscriber,
  MailchimpAutomationQueue,
  MailchimpList,
  MailchimpCampaign,
  MailchimpMember,
  MailchimpSegment,
  MailchimpTemplate,
  MailchimpCampaignReport,
  MailchimpAccount,
  MailchimpFolder,
  MailchimpFile,
  MailchimpLandingPage,
  MailchimpStore,
  MailchimpProduct,
  MailchimpOrder,
  MailchimpConversation,
  MailchimpMergeField,
  CampaignCreatePayload,
  CampaignSettingsUpdate,
  CampaignContentPayload,
} from "../types/index.js";

export class MailchimpService {
  // Per-request deadline and retry budget for every Mailchimp call.
  private static readonly TIMEOUT_MS = Number(
    process.env.MAILCHIMP_TIMEOUT_MS || 60000
  );
  private static readonly MAX_RETRIES = 2;

  private apiKey: string;
  private dataCenter: string;
  private baseUrl: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    // Extract data center from API key (format: xxxxxxxx-us1)
    const keyParts = apiKey.split("-");
    this.dataCenter = keyParts[keyParts.length - 1];
    this.baseUrl = `https://${this.dataCenter}.api.mailchimp.com/3.0`;
  }

  private async makeRequest<T = any>(
    endpoint: string,
    options: any = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const auth = Buffer.from(`anystring:${this.apiKey}`).toString("base64");
    const method: string = (options.method || "GET").toUpperCase();
    const isRead = method === "GET";

    let lastError: Error | undefined;
    for (let attempt = 0; attempt <= MailchimpService.MAX_RETRIES; attempt++) {
      let response: Response;
      try {
        response = await fetch(url, {
          ...options,
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
            ...(options.headers || {}),
          },
          // Without a deadline a stalled call hangs the MCP client until it
          // gives up on its own, which surfaces as an opaque connection error.
          signal: AbortSignal.timeout(MailchimpService.TIMEOUT_MS),
        });
      } catch (error: any) {
        // No response at all (DNS, socket reset, timeout).
        const timedOut =
          error?.name === "TimeoutError" || error?.name === "AbortError";
        lastError = new Error(
          timedOut
            ? `Mailchimp API timeout: ${method} ${endpoint} did not respond within ${MailchimpService.TIMEOUT_MS}ms`
            : `Mailchimp API connection error: ${method} ${endpoint} - ${
                error?.message || error
              }`
        );
        // Retrying a timeout just multiplies the wait until the MCP client
        // gives up. Retry only transient connection failures, and only for
        // reads — a write may already have been applied.
        if (!timedOut && isRead && attempt < MailchimpService.MAX_RETRIES) {
          await MailchimpService.backoff(attempt);
          continue;
        }
        throw lastError;
      }

      // 429 means Mailchimp rejected the call before applying it, so retrying
      // is safe even for writes. A 5xx may or may not have applied, so only
      // reads are retried on those.
      if (
        (response.status === 429 || (isRead && response.status >= 500)) &&
        attempt < MailchimpService.MAX_RETRIES
      ) {
        await MailchimpService.backoff(attempt);
        continue;
      }

      if (!response.ok) {
        throw new Error(
          await MailchimpService.describeError(response, method, endpoint)
        );
      }

      // Some write endpoints (schedule, unschedule, test send, delete) return
      // 204 No Content — response.json() would throw on the empty body.
      if (response.status === 204) {
        return undefined as T;
      }
      const text = await response.text();
      return (text ? JSON.parse(text) : undefined) as T;
    }

    throw (
      lastError ||
      new Error(`Mailchimp API Error: ${method} ${endpoint} failed`)
    );
  }

  private static backoff(attempt: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
  }

  // Mailchimp error bodies carry a human-readable `detail` and, for validation
  // failures, per-field messages. Flatten them so the MCP client shows the
  // actual reason instead of a raw JSON blob.
  private static async describeError(
    response: Response,
    method: string,
    endpoint: string
  ): Promise<string> {
    const raw = await response.text();
    let detail = raw;
    try {
      const body = JSON.parse(raw);
      const fields = (body.errors || [])
        .map((e: any) => `${e.field}: ${e.message}`)
        .join("; ");
      detail = [body.detail || body.title, fields].filter(Boolean).join(" - ");
    } catch {
      // Non-JSON body: keep it verbatim.
    }
    return `Mailchimp API Error: ${response.status} ${response.statusText} on ${method} ${endpoint} - ${detail}`;
  }

  private async makePaginatedRequest<T = any>(
    endpoint: string,
    sortField: string = "create_time",
    sortDirection: "ASC" | "DESC" = "DESC",
    extra?: Record<string, string | number | undefined>
  ): Promise<T> {
    // Mailchimp API allows up to 1000 items per page
    const params = new URLSearchParams({
      count: "1000",
      sort_field: sortField,
      sort_dir: sortDirection,
    });
    for (const [key, value] of Object.entries(extra || {})) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }

    return this.makeRequest<T>(`${endpoint}?${params.toString()}`);
  }

  // GET request with optional query parameters (for report endpoints that
  // support pagination via count/offset and field filtering).
  private async makeGet<T = any>(
    endpoint: string,
    params?: Record<string, string | number | undefined>
  ): Promise<T> {
    let url = endpoint;
    if (params) {
      const qs = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
          qs.append(key, String(value));
        }
      }
      const query = qs.toString();
      if (query) url += `?${query}`;
    }
    return this.makeRequest<T>(url);
  }

  // Write request (POST/PATCH/PUT/DELETE) with optional JSON body.
  private async makeWrite<T = any>(
    method: "POST" | "PATCH" | "PUT" | "DELETE",
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    return this.makeRequest<T>(endpoint, {
      method,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  // Automation Management
  async listAutomations(): Promise<{ automations: MailchimpAutomation[] }> {
    return await this.makePaginatedRequest(
      "/automations",
      "create_time",
      "DESC"
    );
  }

  async getAutomation(workflowId: string): Promise<MailchimpAutomation> {
    return await this.makeRequest(`/automations/${workflowId}`);
  }

  // Automation Email Management
  async listAutomationEmails(
    workflowId: string
  ): Promise<{ emails: MailchimpAutomationEmail[] }> {
    return await this.makePaginatedRequest(
      `/automations/${workflowId}/emails`,
      "send_time",
      "DESC"
    );
  }

  async getAutomationEmail(
    workflowId: string,
    emailId: string
  ): Promise<MailchimpAutomationEmail> {
    return await this.makeRequest(
      `/automations/${workflowId}/emails/${emailId}`
    );
  }

  // Automation Subscriber Management
  async listAutomationSubscribers(
    workflowId: string,
    emailId: string
  ): Promise<{ subscribers: MailchimpAutomationSubscriber[] }> {
    return await this.makePaginatedRequest(
      `/automations/${workflowId}/emails/${emailId}/queue`,
      "timestamp_signup",
      "DESC"
    );
  }

  // Automation Queue Management
  async getAutomationQueue(
    workflowId: string,
    emailId: string
  ): Promise<{ queue: MailchimpAutomationQueue[] }> {
    return await this.makePaginatedRequest(
      `/automations/${workflowId}/emails/${emailId}/queue`,
      "timestamp_signup",
      "DESC"
    );
  }

  // List Management (for automation recipients)
  async listLists(): Promise<{ lists: MailchimpList[] }> {
    return await this.makePaginatedRequest("/lists", "date_created", "DESC");
  }

  async getList(listId: string): Promise<MailchimpList> {
    return await this.makeRequest(`/lists/${listId}`);
  }

  // Automation Reports
  async getAutomationReport(workflowId: string): Promise<any> {
    return await this.makeRequest(`/automations/${workflowId}/emails`);
  }

  async getAutomationEmailReport(
    workflowId: string,
    emailId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/automations/${workflowId}/emails/${emailId}`
    );
  }

  // Automation Subscriber Activity
  async getSubscriberActivity(
    workflowId: string,
    emailId: string,
    subscriberHash: string
  ): Promise<any> {
    return await this.makeRequest(
      `/automations/${workflowId}/emails/${emailId}/queue/${subscriberHash}/activity`
    );
  }

  // Campaign Management
  // Fetching full campaign objects for a large account is slow and huge (3.6 MB
  // and ~30 s for 2400 campaigns). Asking Mailchimp for just the fields this
  // tool returns cuts that to ~275 KB and ~2 s.
  private static readonly CAMPAIGN_LIST_FIELDS = [
    "total_items",
    "campaigns.id",
    "campaigns.type",
    "campaigns.status",
    "campaigns.create_time",
    "campaigns.send_time",
    "campaigns.settings.title",
    "campaigns.settings.subject_line",
  ].join(",");

  async listCampaigns(options?: {
    count?: number;
    offset?: number;
    status?: string;
  }): Promise<{ campaigns: MailchimpCampaign[]; total_items?: number }> {
    return await this.makePaginatedRequest(
      "/campaigns",
      "create_time",
      "DESC",
      {
        count: options?.count ?? 100,
        offset: options?.offset,
        status: options?.status,
        fields: MailchimpService.CAMPAIGN_LIST_FIELDS,
      }
    );
  }

  async getCampaign(campaignId: string): Promise<MailchimpCampaign> {
    return await this.makeRequest(`/campaigns/${campaignId}`);
  }

  // Member Management
  private static readonly MEMBER_LIST_FIELDS = [
    "total_items",
    "members.id",
    "members.email_address",
    "members.status",
    "members.member_rating",
    "members.last_changed",
  ].join(",");

  async listMembers(
    listId: string,
    options?: { count?: number; offset?: number }
  ): Promise<{ members: MailchimpMember[]; total_items?: number }> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/members`,
      "timestamp_signup",
      "DESC",
      {
        count: options?.count ?? 100,
        offset: options?.offset,
        fields: MailchimpService.MEMBER_LIST_FIELDS,
      }
    );
  }

  async getMember(
    listId: string,
    subscriberHash: string
  ): Promise<MailchimpMember> {
    return await this.makeRequest(`/lists/${listId}/members/${subscriberHash}`);
  }

  // Segment Management
  private static readonly SEGMENT_LIST_FIELDS = [
    "total_items",
    "segments.id",
    "segments.name",
    "segments.member_count",
    "segments.type",
    "segments.created_at",
  ].join(",");

  async listSegments(
    listId: string,
    options?: { count?: number; offset?: number }
  ): Promise<{ segments: MailchimpSegment[]; total_items?: number }> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/segments`,
      "created_at",
      "DESC",
      {
        count: options?.count ?? 100,
        offset: options?.offset,
        fields: MailchimpService.SEGMENT_LIST_FIELDS,
      }
    );
  }

  async getSegment(
    listId: string,
    segmentId: number
  ): Promise<MailchimpSegment> {
    return await this.makeRequest(`/lists/${listId}/segments/${segmentId}`);
  }

  // Template Management
  async listTemplates(): Promise<{ templates: MailchimpTemplate[] }> {
    return await this.makePaginatedRequest(
      "/templates",
      "date_created",
      "DESC"
    );
  }

  async getTemplate(templateId: number): Promise<MailchimpTemplate> {
    return await this.makeRequest(`/templates/${templateId}`);
  }

  // Campaign Reports
  private static readonly REPORT_LIST_FIELDS = [
    "total_items",
    "reports.id",
    "reports.campaign_title",
    "reports.type",
    "reports.emails_sent",
    "reports.send_time",
    "reports.opens",
    "reports.clicks",
  ].join(",");

  async listCampaignReports(options?: {
    count?: number;
    offset?: number;
  }): Promise<{ reports: MailchimpCampaignReport[]; total_items?: number }> {
    return await this.makePaginatedRequest("/reports", "send_time", "DESC", {
      count: options?.count ?? 100,
      offset: options?.offset,
      fields: MailchimpService.REPORT_LIST_FIELDS,
    });
  }

  async getCampaignReport(
    campaignId: string
  ): Promise<MailchimpCampaignReport> {
    return await this.makeRequest(`/reports/${campaignId}`);
  }

  // Account Information
  async getAccount(): Promise<MailchimpAccount> {
    return await this.makeRequest("/");
  }

  // Folder Management
  async listFolders(): Promise<{ folders: MailchimpFolder[] }> {
    return await this.makePaginatedRequest("/campaign-folders", "name", "ASC");
  }

  async getFolder(folderId: string): Promise<MailchimpFolder> {
    return await this.makeRequest(`/campaign-folders/${folderId}`);
  }

  // File Manager
  async listFiles(): Promise<{ files: MailchimpFile[] }> {
    return await this.makePaginatedRequest(
      "/file-manager/files",
      "created_at",
      "DESC"
    );
  }

  async getFile(fileId: string): Promise<MailchimpFile> {
    return await this.makeRequest(`/file-manager/files/${fileId}`);
  }

  // Landing Pages
  async listLandingPages(): Promise<{ landing_pages: MailchimpLandingPage[] }> {
    return await this.makePaginatedRequest(
      "/landing-pages",
      "created_at",
      "DESC"
    );
  }

  async getLandingPage(pageId: string): Promise<MailchimpLandingPage> {
    return await this.makeRequest(`/landing-pages/${pageId}`);
  }

  // E-commerce Stores
  async listStores(): Promise<{ stores: MailchimpStore[] }> {
    return await this.makePaginatedRequest(
      "/ecommerce/stores",
      "created_at",
      "DESC"
    );
  }

  async getStore(storeId: string): Promise<MailchimpStore> {
    return await this.makeRequest(`/ecommerce/stores/${storeId}`);
  }

  // E-commerce Products
  async listProducts(
    storeId: string
  ): Promise<{ products: MailchimpProduct[] }> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/products`,
      "created_at",
      "DESC"
    );
  }

  async getProduct(
    storeId: string,
    productId: string
  ): Promise<MailchimpProduct> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/products/${productId}`
    );
  }

  // E-commerce Orders
  async listOrders(storeId: string): Promise<{ orders: MailchimpOrder[] }> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/orders`,
      "processed_at_foreign",
      "DESC"
    );
  }

  async getOrder(storeId: string, orderId: string): Promise<MailchimpOrder> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/orders/${orderId}`
    );
  }

  // Conversations
  async listConversations(): Promise<{
    conversations: MailchimpConversation[];
  }> {
    return await this.makePaginatedRequest(
      "/conversations",
      "timestamp",
      "DESC"
    );
  }

  async getConversation(
    conversationId: string
  ): Promise<MailchimpConversation> {
    return await this.makeRequest(`/conversations/${conversationId}`);
  }

  // Merge Fields
  async listMergeFields(
    listId: string
  ): Promise<{ merge_fields: MailchimpMergeField[] }> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/merge-fields`,
      "display_order",
      "ASC"
    );
  }

  async getMergeField(
    listId: string,
    mergeFieldId: number
  ): Promise<MailchimpMergeField> {
    return await this.makeRequest(
      `/lists/${listId}/merge-fields/${mergeFieldId}`
    );
  }

  // Interest Categories
  async listInterestCategories(listId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/interest-categories`,
      "display_order",
      "ASC"
    );
  }

  async getInterestCategory(listId: string, categoryId: string): Promise<any> {
    return await this.makeRequest(
      `/lists/${listId}/interest-categories/${categoryId}`
    );
  }

  // Interests
  async listInterests(listId: string, categoryId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/interest-categories/${categoryId}/interests`,
      "display_order",
      "ASC"
    );
  }

  async getInterest(
    listId: string,
    categoryId: string,
    interestId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/lists/${listId}/interest-categories/${categoryId}/interests/${interestId}`
    );
  }

  // Tags
  async listTags(listId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/segments`,
      "created_at",
      "DESC"
    );
  }

  async getTag(listId: string, tagId: number): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/segments/${tagId}`);
  }

  // Webhooks
  async listWebhooks(listId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/webhooks`,
      "created_at",
      "DESC"
    );
  }

  async getWebhook(listId: string, webhookId: string): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/webhooks/${webhookId}`);
  }

  // Growth History
  async getGrowthHistory(listId: string): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/growth-history`);
  }

  // Activity Feed
  async getActivityFeed(listId: string): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/activity`);
  }

  // Client Statistics
  async getClientStats(listId: string): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/clients`);
  }

  // Location Statistics
  async getLocationStats(listId: string): Promise<any> {
    return await this.makeRequest(`/lists/${listId}/locations`);
  }

  // Note Management
  async listMemberNotes(listId: string, subscriberHash: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/members/${subscriberHash}/notes`,
      "created_at",
      "DESC"
    );
  }

  async getMemberNote(
    listId: string,
    subscriberHash: string,
    noteId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/lists/${listId}/members/${subscriberHash}/notes/${noteId}`
    );
  }

  // Goal Management
  async listGoals(listId: string, subscriberHash: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/lists/${listId}/members/${subscriberHash}/goals`,
      "created_at",
      "DESC"
    );
  }

  async getGoal(
    listId: string,
    subscriberHash: string,
    goalId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/lists/${listId}/members/${subscriberHash}/goals/${goalId}`
    );
  }

  // Campaign Content
  async getCampaignContent(campaignId: string): Promise<any> {
    return await this.makeRequest(`/campaigns/${campaignId}/content`);
  }

  // Campaign Feedback
  async getCampaignFeedback(campaignId: string): Promise<any> {
    return await this.makeRequest(`/campaigns/${campaignId}/feedback`);
  }

  // Campaign Send Checklist
  async getCampaignSendChecklist(campaignId: string): Promise<any> {
    return await this.makeRequest(`/campaigns/${campaignId}/send-checklist`);
  }

  // Campaign Recipients
  async getCampaignRecipients(campaignId: string): Promise<any> {
    return await this.makeRequest(`/campaigns/${campaignId}/recipients`);
  }

  // Campaign Opens
  async getCampaignOpens(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/opens`);
  }

  // Campaign Clicks
  async getCampaignClicks(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/click-details`);
  }

  // Campaign Unsubscribes
  async getCampaignUnsubscribes(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/unsubscribed`);
  }

  // Campaign Bounces
  async getCampaignBounces(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/bounces`);
  }

  // Campaign Abuse Reports
  async getCampaignAbuseReports(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/abuse-reports`);
  }

  // Campaign Forwards
  async getCampaignForwards(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/forwards`);
  }

  // Campaign Outbound Activity
  async getCampaignOutboundActivity(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/outbound-activity`);
  }

  // Campaign Email Activity
  async getCampaignEmailActivity(campaignId: string): Promise<any> {
    return await this.makeRequest(`/reports/${campaignId}/email-activity`);
  }

  // Campaign Subscriber Activity
  async getCampaignSubscriberActivity(
    campaignId: string,
    subscriberHash: string
  ): Promise<any> {
    return await this.makeRequest(
      `/reports/${campaignId}/email-activity/${subscriberHash}`
    );
  }

  // E-commerce Customers
  async listCustomers(storeId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/customers`,
      "created_at",
      "DESC"
    );
  }

  async getCustomer(storeId: string, customerId: string): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/customers/${customerId}`
    );
  }

  // E-commerce Product Variants
  async listProductVariants(storeId: string, productId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/products/${productId}/variants`,
      "created_at",
      "DESC"
    );
  }

  async getProductVariant(
    storeId: string,
    productId: string,
    variantId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/products/${productId}/variants/${variantId}`
    );
  }

  // E-commerce Order Lines
  async getOrderLines(storeId: string, orderId: string): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/orders/${orderId}/lines`
    );
  }

  // E-commerce Carts
  async listCarts(storeId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/carts`,
      "created_at",
      "DESC"
    );
  }

  async getCart(storeId: string, cartId: string): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/carts/${cartId}`
    );
  }

  // E-commerce Cart Lines
  async getCartLines(storeId: string, cartId: string): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/carts/${cartId}/lines`
    );
  }

  // E-commerce Promo Rules
  async listPromoRules(storeId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/promo-rules`,
      "created_at",
      "DESC"
    );
  }

  async getPromoRule(storeId: string, promoRuleId: string): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/promo-rules/${promoRuleId}`
    );
  }

  // E-commerce Promo Codes
  async listPromoCodes(storeId: string, promoRuleId: string): Promise<any> {
    return await this.makePaginatedRequest(
      `/ecommerce/stores/${storeId}/promo-rules/${promoRuleId}/promo-codes`,
      "created_at",
      "DESC"
    );
  }

  async getPromoCode(
    storeId: string,
    promoRuleId: string,
    promoCodeId: string
  ): Promise<any> {
    return await this.makeRequest(
      `/ecommerce/stores/${storeId}/promo-rules/${promoRuleId}/promo-codes/${promoCodeId}`
    );
  }

  // ==========================================================================
  // Campaign Analytics (Reports API) — read-only, person/link level detail
  // ==========================================================================

  // Click Details: which links were clicked and their total/unique click counts
  async getClickDetails(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/click-details`, {
      count,
      offset,
    });
  }

  // Members who clicked a specific link (requires link_id from getClickDetails)
  async getLinkClickers(
    campaignId: string,
    linkId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(
      `/reports/${campaignId}/click-details/${linkId}/members`,
      { count, offset }
    );
  }

  // Open Details: which members opened the campaign and how many times
  async getOpenDetails(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/open-details`, {
      count,
      offset,
    });
  }

  // Email Activity: per-subscriber timeline (opens, clicks, bounces w/ timestamp)
  async getEmailActivity(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/email-activity`, {
      count,
      offset,
    });
  }

  // Email Activity for a single subscriber
  async getMemberEmailActivity(
    campaignId: string,
    subscriberHash: string
  ): Promise<any> {
    return await this.makeGet(
      `/reports/${campaignId}/email-activity/${subscriberHash}`
    );
  }

  // Locations: opens broken down by geography
  async getReportLocations(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/locations`, {
      count,
      offset,
    });
  }

  // Domain Performance: stats by recipient email domain (gmail, outlook, etc.)
  async getDomainPerformance(campaignId: string): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/domain-performance`);
  }

  // Sent To: recipients the campaign was sent to and their status
  async getSentTo(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/sent-to`, {
      count,
      offset,
    });
  }

  // Unsubscribed: members who unsubscribed from this campaign
  async getUnsubscribed(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/unsubscribed`, {
      count,
      offset,
    });
  }

  // Abuse Reports: spam complaints for this campaign
  async getAbuseReports(campaignId: string): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/abuse-reports`);
  }

  // Advice: Mailchimp's automated feedback based on campaign stats
  async getAdvice(campaignId: string): Promise<any> {
    return await this.makeGet(`/reports/${campaignId}/advice`);
  }

  // E-commerce Product Activity: revenue/products driven by the campaign
  async getEcommerceProductActivity(
    campaignId: string,
    count: number = 100,
    offset: number = 0
  ): Promise<any> {
    return await this.makeGet(
      `/reports/${campaignId}/ecommerce-product-activity`,
      { count, offset }
    );
  }

  // ==========================================================================
  // Campaign Management (write) — create/edit/schedule drafts.
  // Deliberately NO sendCampaign: schedule/unschedule is the only send path.
  // ==========================================================================

  async createCampaign(
    payload: CampaignCreatePayload
  ): Promise<MailchimpCampaign> {
    return await this.makeWrite("POST", "/campaigns", payload);
  }

  async updateCampaignSettings(
    campaignId: string,
    settings: CampaignSettingsUpdate
  ): Promise<MailchimpCampaign> {
    return await this.makeWrite("PATCH", `/campaigns/${campaignId}`, {
      settings,
    });
  }

  async setCampaignContent(
    campaignId: string,
    content: CampaignContentPayload
  ): Promise<any> {
    return await this.makeWrite(
      "PUT",
      `/campaigns/${campaignId}/content`,
      content
    );
  }

  async sendTestEmail(
    campaignId: string,
    testEmails: string[],
    sendType: "html" | "plaintext" = "html"
  ): Promise<void> {
    return await this.makeWrite(
      "POST",
      `/campaigns/${campaignId}/actions/test`,
      { test_emails: testEmails, send_type: sendType }
    );
  }

  async scheduleCampaign(
    campaignId: string,
    scheduleTime: string
  ): Promise<void> {
    return await this.makeWrite(
      "POST",
      `/campaigns/${campaignId}/actions/schedule`,
      { schedule_time: scheduleTime }
    );
  }

  async unscheduleCampaign(campaignId: string): Promise<void> {
    return await this.makeWrite(
      "POST",
      `/campaigns/${campaignId}/actions/unschedule`
    );
  }

  async deleteCampaign(campaignId: string): Promise<void> {
    return await this.makeWrite("DELETE", `/campaigns/${campaignId}`);
  }
}
