import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CompanyIntelligenceReport } from '../../domain/types';
import { EvidenceBadge } from '../EvidenceBadge';

export interface MissingDisclosuresProps {
  readonly report: CompanyIntelligenceReport;
}

interface DisclosureGroup {
  readonly id: string;
  readonly title: string;
  readonly whyItMatters: string;
  readonly items: string[];
}

function groupDisclosures(items: readonly string[]): readonly DisclosureGroup[] {
  const identity: string[] = [];
  const financial: string[] = [];
  const capital: string[] = [];
  const governanceAndDebt: string[] = [];

  for (const item of items) {
    const lower = item.toLowerCase();
    if (
      lower.includes('cin') ||
      lower.includes('registered office') ||
      lower.includes('incorporation date') ||
      lower.includes('commencement')
    ) {
      identity.push(item);
    } else if (
      lower.includes('face value') ||
      lower.includes('securities premium') ||
      lower.includes('paid-up') ||
      lower.includes('allottee')
    ) {
      capital.push(item);
    } else if (
      lower.includes('loan') ||
      lower.includes('charge') ||
      lower.includes('debt') ||
      lower.includes('director') ||
      lower.includes('appointment')
    ) {
      governanceAndDebt.push(item);
    } else {
      financial.push(item);
    }
  }

  const allGroups: DisclosureGroup[] = [
    {
      id: 'identity',
      title: 'Company identity and business',
      whyItMatters:
        'Establishes legal identity, registered jurisdiction, operating sector, and confirmed dates.',
      items: identity,
    },
    {
      id: 'financial',
      title: 'Financial statements and accounting',
      whyItMatters:
        'Required to assess solvency, cash generation, earnings quality, and revision rationale.',
      items: financial,
    },
    {
      id: 'capital',
      title: 'Capital and ownership',
      whyItMatters:
        'Clarifies share structure, paid-up vs. premium allocation, and who holds equity.',
      items: capital,
    },
    {
      id: 'governance-debt',
      title: 'Governance and debt',
      whyItMatters:
        'Confirms active board authority, registered lender charges, and actual repayment status.',
      items: governanceAndDebt,
    },
  ];

  return allGroups.filter((g) => g.items.length > 0);
}

export function MissingDisclosures({ report }: MissingDisclosuresProps) {
  const groups = groupDisclosures(report.missingDisclosures);
  const [collapsedIds, setCollapsedIds] = useState<ReadonlySet<string>>(() => new Set());

  if (groups.length === 0) {
    return null;
  }

  const toggleGroup = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      aria-labelledby="missing-disclosures-heading"
      className="rounded-xl border border-line bg-card p-5 shadow-xs sm:p-7"
    >
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy">
            Scope &amp; Gaps
          </p>
          <h2
            id="missing-disclosures-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-ink"
          >
            What cannot be established from the supplied records
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Grouped from the pipeline&apos;s missing-disclosure findings. Missing records do not
            imply misconduct, non-compliance, or financial distress.
          </p>
        </div>
        <EvidenceBadge level="missing_conflicting" subKind="missing" compact />
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        {groups.map((group) => {
          const isCollapsed = collapsedIds.has(group.id);
          return (
            <div
              key={group.id}
              className="min-w-0 rounded-lg border border-line bg-surface/60"
            >
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={!isCollapsed}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{group.title}</span>
                  <span className="text-[11px] text-ink-muted">
                    {group.items.length} disclosure item(s) not supplied
                  </span>
                </div>
                {isCollapsed ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                )}
              </button>

              {!isCollapsed ? (
                <div className="border-t border-line px-4 py-3 text-xs leading-relaxed">
                  <p className="text-[11px] text-ink-muted">
                    <strong className="text-ink">Why it matters:</strong> {group.whyItMatters}
                  </p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-ink">
                    {group.items.map((item) => (
                      <li key={item} className="break-words">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
