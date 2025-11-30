namespace SakuraHomeAPI.Models
{
    public class EmailVerificationModel
    {
        public string UserName { get; set; } = string.Empty;
        public string VerificationUrl { get; set; } = string.Empty;
        public string SupportEmail { get; set; } = string.Empty;
    }
}
