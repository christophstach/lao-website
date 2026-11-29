import { Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { reveal } from "../lib/reveal";

type SectionHeadProps = {
  index: string;
  label: string;
  title: JSX.Element;
  link?: { href: string; label: string } | undefined;
  as?: "h1" | "h2";
};

export const SectionHead = (props: SectionHeadProps) => (
  <header class="section-head" ref={reveal()}>
    <span class="t-micro">
      {props.index} — {props.label}
    </span>
    <Show when={props.as === "h1"} fallback={<h2 class="t-display-md">{props.title}</h2>}>
      <h1 class="t-display-lg">{props.title}</h1>
    </Show>
    <Show when={props.link}>
      {(link) => (
        <a class="link-arrow" href={link().href}>
          {link().label}
        </a>
      )}
    </Show>
  </header>
);
