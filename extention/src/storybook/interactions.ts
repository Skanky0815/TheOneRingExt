import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { culture, calling } from "./fixtures";

export async function checkStepViewport(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  await waitFor(() =>
    expect(canvas.getAllByRole("region", { name: /: Auswahl$/ })).toHaveLength(
      1,
    ),
  );
  const region = canvas.getByRole("region", { name: /: Auswahl$/ });
  const root = region.parentElement!;
  const heading = root.querySelector("h3")!;
  const next = within(root).getByRole("button", {
    name: /^(weiter|Charakter speichern)$/,
  });
  const viewportHeight = canvasElement.ownerDocument.defaultView!.innerHeight;
  await waitFor(() => {
    expect(heading.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    expect(next.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      viewportHeight,
    );
    expect(region.clientHeight).toBeGreaterThan(0);
  });
  const top = heading.getBoundingClientRect().top;
  const bottom = next.getBoundingClientRect().bottom;
  region.scrollTop = region.scrollHeight;
  fireEvent.scroll(region);
  expect(heading.getBoundingClientRect().top).toBeCloseTo(top, 0);
  expect(next.getBoundingClientRect().bottom).toBeCloseTo(bottom, 0);
  region.scrollTop = 0;
  fireEvent.scroll(region);
}

export async function selectCulture(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const overview = canvas.queryByRole("button", {
    name: `${culture.name} auswählen`,
  });
  if (overview) await userEvent.click(overview);
  const dialog = within(canvasElement.ownerDocument.body).queryByRole("dialog");
  const card = within(
    dialog ??
      (canvas
        .getByRole("heading", { name: culture.name })
        .closest(".MuiCard-root") as HTMLElement),
  );
  const select = card.getByRole("button", { name: new RegExp(culture.name) });
  await expect(select).toBeDisabled();
  await userEvent.click(card.getAllByRole("checkbox")[0]);
  if (culture.attributeBonus)
    await userEvent.click(card.getByRole("radio", { name: "Kraft" }));
  if (culture.favoriteSkillOptions) {
    await userEvent.click(card.getByRole("button", { name: /^Fähigkeiten/ }));
    await userEvent.click(
      card.getByRole("radio", { name: culture.favoriteSkillOptions[0] }),
    );
  }
  await userEvent.click(card.getByRole("button", { name: /Kampffähigkeiten/ }));
  const used = new Set<string>();
  for (const row of within(
    card.getByRole("region", { name: /Kampffähigkeiten/ }),
  ).getAllByRole("row")) {
    const button = within(row)
      .getAllByRole("button")
      .find((b) => !used.has(b.textContent ?? ""))!;
    used.add(button.textContent ?? "");
    await userEvent.click(button);
  }
  await userEvent.click(
    card.getByRole("button", { name: /Einzigartige Merkmale/ }),
  );
  for (const feature of culture.distinctiveFeatures.features.slice(
    0,
    culture.distinctiveFeatures.limit,
  )) {
    await userEvent.click(
      card.getByText(feature.name, { exact: true }).closest("[role=button]")!,
    );
  }
  await expect(select).toBeEnabled();
  await userEvent.click(select);
  if (dialog)
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByRole("dialog"),
      ).not.toBeInTheDocument(),
    );
}

export async function selectCalling(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const overview = canvas.queryByRole("button", {
    name: `${calling.name} auswählen`,
  });
  if (overview) await userEvent.click(overview);
  const dialog = within(canvasElement.ownerDocument.body).queryByRole("dialog");
  const card = within(
    dialog ??
      (canvas
        .getByRole("heading", { name: calling.name })
        .closest(".MuiCard-root") as HTMLElement),
  );
  const select = card.getByRole("button", { name: new RegExp(calling.name) });
  await expect(select).toBeDisabled();
  for (const skill of calling.favoriteSkills.skills.slice(
    0,
    calling.favoriteSkills.limit,
  )) {
    await userEvent.click(card.getByRole("button", { name: skill }));
  }
  await expect(select).toBeEnabled();
  await userEvent.click(select);
  if (dialog)
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByRole("dialog"),
      ).not.toBeInTheDocument(),
    );
}

export async function spendStartingExperience(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const skills = Object.values(culture.skills)
    .flat()
    .filter((skill) => skill.value === 0)
    .slice(0, 3);
  for (const [index, skill] of skills.entries()) {
    within(canvas.getByText(skill.name, { exact: true }).parentElement!)
      .getByRole("radio", {
        name: `${3 - index} Star${3 - index === 1 ? "" : "s"}`,
      })
      .focus();
    await userEvent.keyboard("[Space]");
  }
}
