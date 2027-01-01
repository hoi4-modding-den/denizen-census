"use client";

import { Box } from "@mui/material";
import DOMPurify from "isomorphic-dompurify";
import showdown from "showdown";

const converter = new showdown.Converter({
  tables: true,
  tasklists: true,
  simpleLineBreaks: true,
  strikethrough: true,
  openLinksInNewWindow: true,
  ghCodeBlocks: true,
});

export default function MarkdownContent({
  id,
  text,
}: {
  id?: string;
  text: string;
}) {
  const html = DOMPurify.sanitize(converter.makeHtml(text), {
    USE_PROFILES: { html: true },
    ALLOW_DATA_ATTR: false,
  });

  return <Box id={id} dangerouslySetInnerHTML={{ __html: html }} />;
}