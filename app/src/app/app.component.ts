import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { interval, Subscription } from 'rxjs';

interface ProcessedEmail {
  title: string;
  summary: string;
  priority: string;
  score: number;
  date: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Email Agent';
  emails: ProcessedEmail[] = [];
  loading = false;
  error = '';
  loggedIn = false;
  timeRange = '30';
  searchTerm = '';
  priorityFilter = 'ALL';
  autoRefresh = true;
  autoRefreshSeconds = 30;
  lastUpdatedAt: number | null = null;
  nowMs = Date.now();
  private fetchSub: Subscription | null = null;
  private clockSub: Subscription | null = null;
  private nextRefreshAtMs: number | null = null;

  private readonly API = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.startClock();
    this.checkAuthStatus();
  }

  login(): void {
    window.location.href = `${this.API}/login`;
  }

  logout(): void {
    this.http.post(`${this.API}/api/auth/logout`, {}, { withCredentials: true })
      .subscribe({
        next: () => {
          this.loggedIn = false;
          this.emails = [];
          this.error = '';
          this.lastUpdatedAt = null;
          this.nextRefreshAtMs = null;
        },
        error: () => {
          this.loggedIn = false;
          this.emails = [];
        }
      });
  }

  checkAuthStatus(): void {
    this.http.get<{ authenticated: boolean }>(`${this.API}/api/auth/status`, { withCredentials: true })
      .subscribe({
        next: (res) => {
          this.loggedIn = res.authenticated;
          if (res.authenticated) {
            this.fetchProcessedEmails();
          } else {
            this.lastUpdatedAt = null;
            this.nextRefreshAtMs = null;
          }
        },
        error: () => {
          this.loggedIn = false;
        }
      });
  }

  fetchProcessedEmails(trigger: 'manual' | 'auto' = 'manual'): void {
    if (this.loading) {
      if (trigger === 'manual') {
        this.cancelFetch();
      } else {
        return;
      }
    }

    this.loading = true;
    this.error = '';
    let url = `${this.API}/api/process`;
    if (this.timeRange && this.timeRange !== '0') {
      const d = new Date();
      d.setDate(d.getDate() - parseInt(this.timeRange, 10));
      const after = d.toISOString().split('T')[0];
      url += `?after=${after}`;
    }
    this.fetchSub = this.http.get<{ count: number; emails: ProcessedEmail[] }>(url, { withCredentials: true })
      .subscribe({
        next: (res) => {
          this.emails = res.emails;
          this.lastUpdatedAt = Date.now();
          this.loading = false;
          this.scheduleNextRefresh();
        },
        error: (err) => {
          if (err.status === 401) {
            this.loggedIn = false;
            this.emails = [];
            this.nextRefreshAtMs = null;
          }
          this.error = err.error?.error || 'Failed to load emails. Make sure you are logged in.';
          this.loading = false;
          if (this.loggedIn) {
            this.scheduleNextRefresh();
          }
        }
      });
  }

  cancelFetch(): void {
    if (this.fetchSub) {
      this.fetchSub.unsubscribe();
      this.fetchSub = null;
    }
    this.loading = false;
  }

  ngOnDestroy(): void {
    this.cancelFetch();
    if (this.clockSub) {
      this.clockSub.unsubscribe();
      this.clockSub = null;
    }
  }

  downloadDocx(): void {
    if (this.emails.length === 0) return;
    this.http.post(`${this.API}/api/download-docx`, { emails: this.emails }, { responseType: 'blob', withCredentials: true })
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'email-triage.docx';
          link.click();
          URL.revokeObjectURL(url);
        },
        error: (err) => {
          this.error = err.error?.error || 'Failed to download DOCX file.';
          console.error('Download error:', err);
        }
      });
  }

  downloadCsv(): void {
    if (this.emails.length === 0) return;
    const header = 'Priority,Score,Date,Title,Summary';
    const rows = this.emails.map(e =>
      `${e.priority},${e.score},"${(e.date || '').replace(/"/g, '""')}","${e.title.replace(/"/g, '""')}","${e.summary.replace(/"/g, '""')}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-triage.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  importancePercent(score: number): number {
    return Math.min(100, Math.max(0, score));
  }

  priorityColor(priority: string): string {
    switch (priority) {
      case 'P1': return '#e53935';
      case 'P2': return '#fb8c00';
      case 'P3': return '#fdd835';
      case 'P4': return '#43a047';
      default: return '#90a4ae';
    }
  }

  get filteredEmails(): ProcessedEmail[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.emails.filter((email) => {
      const matchesPriority =
        this.priorityFilter === 'ALL' || email.priority === this.priorityFilter;
      const matchesSearch =
        !search ||
        email.title.toLowerCase().includes(search) ||
        email.summary.toLowerCase().includes(search);
      return matchesPriority && matchesSearch;
    });
  }

  get nextRefreshInSeconds(): number {
    if (!this.autoRefresh || !this.nextRefreshAtMs || !this.loggedIn) {
      return 0;
    }
    return Math.max(0, Math.ceil((this.nextRefreshAtMs - this.nowMs) / 1000));
  }

  onTimeRangeChange(): void {
    this.fetchProcessedEmails();
  }

  onAutoRefreshToggle(): void {
    if (this.autoRefresh) {
      this.scheduleNextRefresh();
      return;
    }
    this.nextRefreshAtMs = null;
  }

  onAutoRefreshRateChange(): void {
    if (this.autoRefresh) {
      this.scheduleNextRefresh();
    }
  }

  private startClock(): void {
    this.clockSub = interval(1000).subscribe(() => {
      this.nowMs = Date.now();
      if (
        this.autoRefresh &&
        this.loggedIn &&
        !this.loading &&
        this.nextRefreshAtMs !== null &&
        this.nowMs >= this.nextRefreshAtMs
      ) {
        this.fetchProcessedEmails('auto');
      }
    });
  }

  private scheduleNextRefresh(): void {
    if (!this.autoRefresh || !this.loggedIn) {
      this.nextRefreshAtMs = null;
      return;
    }
    this.nextRefreshAtMs = Date.now() + this.autoRefreshSeconds * 1000;
  }
}
