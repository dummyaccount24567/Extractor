"use client";

import { useEffect, useState } from "react";
import { Pagination } from "@/components/Pagination";
import { RequestModal } from "@/components/RequestModal";
import { ResultsTable, type GermplasmEntry } from "@/components/ResultsTable";
import styles from "./home.module.css";
import { Toast } from "@/components/Toast";

type EntriesResponse = {
  data: GermplasmEntry[];
  total: number;
  page: number;
  totalPages: number;
};

const PAGE_SIZE = 20;

const stats = [
  ["40", "Sequenced Varieties"],
  ["6,000+", "Germplasm Accessions"],
  ["Marker Development", "and Utilization"],
  ["Target Seq &", "Analyses"],
  ["Multi-Species", "(Rice, Wheat, Animals & Human)"],
];

const tools = [
  ["Gene Search", "Genes, function", "and annotations"],
  ["Variant Explorer", "SNPs, INDELs and", "functional impact"],
  ["BLAST Search", "BLASTn & BLASTp", "(BLAST Services)"],
  ["Variety Comparison", "Shared and unique", "genetic variation"],
  ["Germplasm Database", "Search genotypes and", "explore 90+ traits"],
  ["Marker Portal", "Discover and utilize", "molecular markers"],
];

const filters = ["CLCUV resistant", "Drought tolerant", "Heat tolerant", "Long & fine fibre", "Host institute"];

function Icon({ index }: { index: number }) {
  return <span aria-hidden="true" className={styles.icon} style={{ backgroundPositionX: -40 * index }} />;
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [entries, setEntries] = useState<GermplasmEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<GermplasmEntry | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    async function loadEntries() {
      if (!debouncedSearch) {
        setEntries([]);
        setTotal(0);
        setTotalPages(1);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const params = new URLSearchParams({
          search: debouncedSearch,
          page: String(page),
          limit: String(PAGE_SIZE),
        });

        const response = await fetch(`/api/entries?${params.toString()}`, {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Search failed");
        const result = (await response.json()) as EntriesResponse;
        setEntries(result.data);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      } catch {
        setEntries([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        setIsLoading(false);
      }
    }

    loadEntries();
  }, [debouncedSearch, page]);

  function searchFor(value: string) {
    setSearch(value);
    setDebouncedSearch(value.trim());
    setPage(1);
  }

  return (
    <main id="home" className={styles.home}>
      <header className={styles.header}>
        <div className={styles.crest} role="img" aria-label="MNSUAM crest" />
        <div className={styles.brand}>
          <p>MNSUAM Genomics &amp; Germplasm Initiative <span>(MGGI)</span></p>
          <nav aria-label="Main navigation" className={styles.nav}>
            <a href="#home" aria-current="page">Home</a>
            {["BLAST", "Germplasm", "Compare", "Diagnostics", "Services", "Submit", "Analyse"].map((item) => (
              item === "Germplasm"
                ? <a key={item} href="#search">Germplasm <i aria-hidden="true" /></a>
                : <span key={item} aria-disabled="true">{item} <i aria-hidden="true" /></span>
            ))}
          </nav>
        </div>
        <div className={styles.dna}>5G<br />DNA</div>
      </header>

      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroCopy}>
          <h1 id="hero-title">Explore Genomics.<br /><em>Discover More.</em></h1>
          <p>A unified platform for genomics, germplasm,<br className={styles.desktopBreak} /> marker development and beyond.</p>
          <div className={styles.actions}>
            <a href="#initiative">Explore the Initiative <span aria-hidden="true">→</span></a>
            <a href="#search">Browse Germplasm <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <ul className={styles.stats} aria-label="Initiative at a glance">
          {stats.map(([title, subtitle], index) => (
            <li key={title}><Icon index={index} /><div><strong>{title}</strong><small>{subtitle}</small></div></li>
          ))}
        </ul>

        <section id="initiative" aria-labelledby="initiative-title">
          <h2 id="initiative-title" className={styles.sectionTitle}>Explore the Initiative</h2>
          <div className={styles.cards}>
            {tools.map(([title, firstLine, secondLine], index) => {
              const copy = (
                <>
                  <Icon index={index + 5} />
                  <h3>{title}</h3>
                  <p>{firstLine}<br />{secondLine}</p>
                  <span className={styles.arrow} aria-hidden="true">→</span>
                </>
              );
              return title === "Germplasm Database"
                ? <a key={title} href="#search" className={styles.card}>{copy}</a>
                : <article key={title} className={styles.card}>{copy}</article>;
            })}
          </div>
        </section>

        <div className={styles.resources}>
          <section className={styles.searchPanel}>
            <form onSubmit={(event) => { event.preventDefault(); searchFor(search); }}>
              <label htmlFor="search"><span aria-hidden="true">❧</span> Search Our Resources</label>
              <div className={styles.searchRow}>
                <input id="search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search gene, variety, germplasm or trait..." />
                <button type="submit" aria-label="Search"><span aria-hidden="true" className={styles.magnifier} /></button>
              </div>
            </form>
            <div className={styles.filters}>
              {filters.map((filter) => <button key={filter} type="button" onClick={() => searchFor(filter)}>{filter}</button>)}
            </div>
          </section>

          <section className={styles.featured} aria-labelledby="featured-title">
            <h2 id="featured-title"><span aria-hidden="true">★</span> Featured Genotypes</h2>
            <button type="button" onClick={() => searchFor("CIM-473")}>
              <strong>CIM-473</strong>
              <small>Genomic &amp; Germplasm Profile <span aria-hidden="true">→</span></small>
            </button>
          </section>
        </div>
        {debouncedSearch ? (
          <section className="rounded-[2rem] border border-emerald-200/80 bg-white/95 shadow-[0_20px_60px_-36px_rgba(22,101,52,0.2)]">
            <div className="border-b border-emerald-100 px-4 py-4 sm:px-6">
              <p className="text-sm text-emerald-900/75">
                Showing {entries.length} of {total} records for: {debouncedSearch}
              </p>
            </div>
            <ResultsTable entries={entries} isLoading={isLoading} onRequest={setSelectedEntry} />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </section>
        ) : null}
      </div>

      <footer className={styles.footer}>Advancing Genomics for a Sustainable Future</footer>

      <RequestModal
        entry={selectedEntry}
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        onSuccess={() => setToastMessage("Your request has been submitted successfully!")}
      />

      {toastMessage ? <Toast message={toastMessage} onClose={() => setToastMessage("")} /> : null}
    </main>
  );
}
