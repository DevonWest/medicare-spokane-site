import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";

function sourceDate(value: string): string {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(parsed);
}

interface PublishedArticleBodyProps {
  body: string;
  sources: readonly { title: string; url: string; publisher: string; checkedAt: string }[];
  children?: ReactNode;
}

export default function PublishedArticleBody({ body, sources, children }: PublishedArticleBodyProps) {
  return (
    <>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={defaultUrlTransform}
        components={{
          h1: ({ children }) => (
            <h2 className="mb-4 mt-10 text-3xl font-bold leading-tight text-gray-950 first:mt-0">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mb-4 mt-10 text-3xl font-bold leading-tight text-gray-950 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-3 mt-8 text-2xl font-bold leading-tight text-gray-950">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-2 mt-6 text-xl font-semibold text-gray-950">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="my-4 text-lg leading-8 text-gray-700">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="my-5 list-disc space-y-2 pl-7 text-lg leading-8 text-gray-700">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-5 list-decimal space-y-2 pl-7 text-lg leading-8 text-gray-700">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-4 border-blue-600 bg-blue-50 px-5 py-3 text-blue-950">
              {children}
            </blockquote>
          ),
          a: ({ href = "", children }) => {
            const external = /^https?:\/\//i.test(href);
            return (
              <a
                href={href}
                className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900"
                {...(external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="my-7 overflow-x-auto rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-100 text-slate-900">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 font-semibold">{children}</th>
          ),
          td: ({ children }) => (
            <td className="border-t border-slate-200 px-4 py-3 align-top leading-6">
              {children}
            </td>
          ),
          hr: () => <hr className="my-9 border-slate-200" />,
          strong: ({ children }) => (
            <strong className="font-bold text-gray-950">{children}</strong>
          ),
        }}
      >
        {body}
      </ReactMarkdown>

      {children}

      {sources.length > 0 ? (
        <section className="mt-12 border-t border-slate-200 pt-8" aria-labelledby="cms-sources-heading">
          <h2 id="cms-sources-heading" className="text-2xl font-bold text-gray-950">
            Official sources
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-700">
            {sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-900"
                >
                  {source.title}
                </a>{" "}
                — {source.publisher}; checked {sourceDate(source.checkedAt)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
