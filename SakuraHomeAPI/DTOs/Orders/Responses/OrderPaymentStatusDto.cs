namespace SakuraHomeAPI.DTOs.Orders.Responses
{
    /// <summary>
    /// Payment status response for polling
    /// </summary>
    public class OrderPaymentStatusDto
    {
        public int OrderId { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string PaymentStatusText { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string Currency { get; set; } = "VND";
        public DateTime LastUpdated { get; set; }

        // Payment details
        public string PaymentMethod { get; set; } = string.Empty;
        public string? TransactionId { get; set; }

        // Status flags
        public bool IsPaid { get; set; }
        public bool IsPending { get; set; }
        public bool IsFailed { get; set; }

#if DEBUG
        public Dictionary<string, object>? DebugInfo { get; set; }
#endif
    }
}