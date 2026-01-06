import { useState, FormEvent } from "react";
import { createTicket, CreateTicketRequest } from "../api/tickets";

interface AddTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddTicketModal({ isOpen, onClose, onSuccess }: AddTicketModalProps) {
  const [formData, setFormData] = useState<CreateTicketRequest>({
    contactName: "",
    contactEmail: "",
    customerPhoneNumber: "",
    subject: "",
    description: "",
    status: "Open",
    priority: "Medium",
    source: "WEBSITE",
    stage: "New",
    priorityScore: 0,
    budget: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Convert priority to priorityScore (0-100 scale)
      const priorityMap: Record<string, number> = {
        Low: 25,
        Medium: 50,
        High: 75,
        Urgent: 100,
      };
      const priorityScore = priorityMap[formData.priority || "Medium"] || 50;

      await createTicket({
        ...formData,
        priorityScore,
      });

      // Reset form
      setFormData({
        contactName: "",
        contactEmail: "",
        customerPhoneNumber: "",
        subject: "",
        description: "",
        status: "Open",
        priority: "Medium",
        source: "WEBSITE",
        stage: "New",
        priorityScore: 0,
        budget: "",
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to create ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof CreateTicketRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Ticket</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="error-message" style={{ marginBottom: "1rem" }}>
              {error}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contactName">Contact Name *</label>
              <input
                id="contactName"
                type="text"
                value={formData.contactName}
                onChange={(e) => handleChange("contactName", e.target.value)}
                placeholder="Enter contact name"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="contactEmail">Contact Email</label>
              <input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => handleChange("contactEmail", e.target.value)}
                placeholder="Enter email address"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="customerPhoneNumber">Phone Number</label>
              <input
                id="customerPhoneNumber"
                type="tel"
                value={formData.customerPhoneNumber}
                onChange={(e) => handleChange("customerPhoneNumber", e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
            <div className="form-group">
              <label htmlFor="source">Source</label>
              <select
                id="source"
                value={formData.source}
                onChange={(e) => handleChange("source", e.target.value)}
              >
                <option value="WEBSITE">Website</option>
                <option value="SOCIAL">Social Media</option>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              id="subject"
              type="text"
              value={formData.subject}
              onChange={(e) => handleChange("subject", e.target.value)}
              placeholder="Enter ticket subject"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Enter ticket description"
              rows={4}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
              >
                <option value="Open">Open</option>
                <option value="InProgress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                value={formData.priority}
                onChange={(e) => handleChange("priority", e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="stage">Stage</label>
              <select
                id="stage"
                value={formData.stage}
                onChange={(e) => handleChange("stage", e.target.value)}
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Booked">Booked</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="budget">Budget</label>
              <input
                id="budget"
                type="text"
                value={formData.budget}
                onChange={(e) => handleChange("budget", e.target.value)}
                placeholder="Enter budget"
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

