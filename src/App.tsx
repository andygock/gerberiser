import { useMemo, useState } from "react";
import styles from "./App.module.css";
import { ControlPane } from "./components/ControlPane";
import { PreviewPane } from "./components/PreviewPane";
import { Modal } from "./components/Modal";
import { patterns, defaultValuesFor } from "./patterns";
import type { PatternValues } from "./patterns/types";
import { gerberFile, downloadTextFile } from "./lib/gerber";
import { useTheme } from "./context/ThemeContext";

const MIT_LICENSE = `MIT License

Copyright (c) 2026 Andy Gock

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export function App() {
  const [patternId, setPatternId] = useState(patterns[0].id);
  const [isLicenseOpen, setIsLicenseOpen] = useState(false);
  const activePattern = useMemo(
    () => patterns.find((p) => p.id === patternId) ?? patterns[0],
    [patternId],
  );
  const [valuesByPattern, setValuesByPattern] = useState<
    Record<string, PatternValues>
  >(() =>
    Object.fromEntries(
      patterns.map((pattern) => [pattern.id, defaultValuesFor(pattern)]),
    ),
  );
  const { theme, toggleTheme } = useTheme();
  const values =
    valuesByPattern[activePattern.id] ?? defaultValuesFor(activePattern);
  const result = useMemo(() => {
    try {
      return { ok: true as const, value: activePattern.generate(values) };
    } catch (error) {
      return {
        ok: false as const,
        error:
          error instanceof Error
            ? error.message
            : "Unknown pattern generation error.",
      };
    }
  }, [activePattern, values]);

  const exportGerber = () => {
    if (!result.ok) return;
    const safeName = activePattern.id
      .replace(/[^a-z0-9-]/gi, "-")
      .toLowerCase();
    downloadTextFile(
      `${safeName}.gbr`,
      gerberFile(activePattern.name, result.value.polygons),
    );
  };

  const updateValue = (key: string, value: string | number) => {
    setValuesByPattern((current) => ({
      ...current,
      [activePattern.id]: { ...current[activePattern.id], [key]: value },
    }));
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.title}>
          <h1>Gerberiser</h1>
          <span>single solder stencil footprint generator</span>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={toggleTheme}>
            {theme === "dark" ? "Light" : "Dark"} theme
          </button>
          <button type="button" disabled={!result.ok} onClick={exportGerber}>
            Export RS-274X
          </button>
        </div>
      </header>
      <main className={styles.main}>
        <aside className={styles.left}>
          <ControlPane
            patterns={patterns}
            activePattern={activePattern}
            values={values}
            onPatternChange={setPatternId}
            onValueChange={updateValue}
            result={result}
          />
        </aside>
        <section className={styles.right}>
          <PreviewPane result={result} patternName={activePattern.name} />
        </section>
      </main>
      <footer className={styles.footer}>
        {/* <span>Author:</span> */}
        <span className={styles.grow}></span>
        <a href="https://gock.net/" target="_blank" rel="noreferrer">
          &copy; Andy Gock
        </a>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setIsLicenseOpen(true);
          }}
        >
          Terms and Conditions
        </a>
        <a
          href="https://github.com/andygock/gerberiser"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </footer>
      <Modal
        isOpen={isLicenseOpen}
        onClose={() => setIsLicenseOpen(false)}
        title="Terms and Conditions"
      >
        {MIT_LICENSE}
      </Modal>
    </div>
  );
}
