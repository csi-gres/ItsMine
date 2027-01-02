import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './portal-register.css';

export default function PortalPolicies() {
  const location = useLocation();

  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) {
      window.scrollTo(0, 0);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.state]);

  return (
    <section className="portal-register-section">
      <div className="portal-container" style={{ maxWidth: 880 }}>
        <div className="reg-header">
          <Link to="/cyber-security" className="portal-nav-link portal-nav-back" style={{ paddingLeft: 0, marginBottom: 14 }}>
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            Back to CyberXplore Overview
          </Link>
          <span className="portal-kicker" style={{ display: 'block' }}>CyberXplore · Official Policies</span>
          <h1 className="portal-section-title" style={{ fontSize: 'clamp(2rem, 4.6vw, 3.3rem)' }}>
            Data Privacy &amp; Refund Policies
          </h1>
          <p className="portal-section-sub">
            Please review how participant data is handled and our refund terms before completing registration for CyberXplore (Jan 20, 21 &amp; 22).
          </p>
        </div>

        <div className="portal-policy-stack">
          {/* 1. Data Privacy Policy */}
          <article id="privacy" className="portal-register-card portal-policy-card">
            <div>
              <span className="portal-kicker">01 · Privacy</span>
              <h2 className="reg-pane-title">Data Privacy Policy</h2>
            </div>

            <div className="portal-policy-list">
              <div>
                <h3>Information We Collect</h3>
                <p>
                  During registration, we collect each participant&apos;s Full Name, Roll Number, Year of Study,
                  Email Address, Mobile Number, and your MyClassBoard Payment Reference / Transaction Number.
                </p>
              </div>
              <div>
                <h3>How Your Data Is Used</h3>
                <p>
                  Your details are used strictly for event registration, payment verification, attendance tracking,
                  Day 3 solo competition scoring, official event communication, and issuing QR-verified CSI GRIET certificates.
                </p>
              </div>
              <div>
                <h3>Security &amp; Restricted Access</h3>
                <p>
                  Registration tables are locked behind server-side access controls and are never publicly readable.
                  Submissions pass through encrypted HTTPS, human verification, and rate-limiting protections.
                  On the public Status Verification page, only your status and masked name/roll number are displayed —
                  emails, phone numbers, and transaction references are never exposed publicly.
                </p>
              </div>
              <div>
                <h3>Local Device Storage</h3>
                <p>
                  To prevent losing your entered details during the college payment redirect, form progress is
                  temporarily saved locally in your browser (IndexedDB) and cleared automatically once registration is submitted.
                </p>
              </div>
              <div>
                <h3>Third-Party Sharing &amp; Retention</h3>
                <p>
                  We do not sell, rent, or share participant personal information with advertisers or unrelated third parties.
                  Data is retained only as long as required for event operations, payment reconciliation, and certificate verification.
                </p>
              </div>
            </div>
          </article>

          {/* 2. Refund & Cancellation Policy */}
          <article id="refund" className="portal-register-card portal-policy-card">
            <div>
              <span className="portal-kicker">02 · Refunds</span>
              <h2 className="reg-pane-title">Refund &amp; Cancellation Policy</h2>
            </div>

            <div className="portal-solo-banner portal-glass" style={{ marginTop: 0 }}>
              <i className="fa-solid fa-file-contract" aria-hidden="true" />
              <p>
                <strong>General Rule:</strong> Event registrations cannot be cancelled or refunded in any case if a participant chooses to withdraw or is unable to attend.
              </p>
            </div>

            <div className="portal-policy-list">
              <div>
                <h3>Participant Withdrawal</h3>
                <p>
                  Once a registration fee is paid (Single Pass ₹250 or Bulk 3-Pass Pack ₹600), no cancellation or
                  refund will be processed under any circumstances for voluntary withdrawal, scheduling conflicts,
                  duplicate self-booking mistakes, or non-attendance.
                </p>
              </div>
              <div>
                <h3>Event Cancellation by Organizers</h3>
                <p>
                  If CyberXplore is cancelled by the organizers due to unavoidable circumstances, eligible
                  participants will receive a refund in accordance with college payment settlement procedures.
                </p>
              </div>
              <div>
                <h3>Special / Exceptional Cases</h3>
                <p>
                  In rare or exceptional situations, whether a refund may be considered or approved will be
                  decided solely by the CSI GRIET Organizing Committee. The committee&apos;s decision is final.
                </p>
              </div>
            </div>
          </article>

          {/* 3. Contact Committee (President & Umesh ONLY) */}
          <article id="contact" className="portal-register-card portal-policy-card">
            <div>
              <span className="portal-kicker">03 · Contact Committee</span>
              <h2 className="reg-pane-title">Contact Committee</h2>
              <p className="reg-pane-sub">
                For questions regarding data privacy, payment verification, or refund decisions, reach out directly to the Organizing Committee below.
              </p>
            </div>

            <div className="reg-support-list">
              <a href="tel:+919059019959" className="reg-support-link">
                <i className="fa-solid fa-phone" aria-hidden="true" />
                <div>
                  <strong>Sai Hansika Rapuru</strong>
                  <span>President · +91 90590 19959</span>
                </div>
              </a>
              <a href="tel:+919912576361" className="reg-support-link">
                <i className="fa-solid fa-phone" aria-hidden="true" />
                <div>
                  <strong>Umesh Chandran Yenugula</strong>
                  <span>Vice President · +91 99125 76361</span>
                </div>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
