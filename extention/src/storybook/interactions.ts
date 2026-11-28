import { expect, userEvent, within } from "storybook/test";
import { culture, calling } from "./fixtures";

export async function selectCulture(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const card = within(
    canvas
      .getByRole("heading", { name: culture.name })
      .closest(".MuiCard-root") as HTMLElement,
  );
  const select = card.getByRole("button", { name: new RegExp(culture.name) });
  await expect(select).toBeDisabled();
  await userEvent.click(card.getAllByRole("checkbox")[0]);
  if (culture.attributeBonus) await userEvent.click(card.getByRole("radio", { name: "Kraft" }));
  await userEvent.click(card.getByRole("tab", { name: "Kampffähigkeiten" }));
  const used = new Set<string>();
  for (const row of card.getAllByRole("row")) {
    const button = within(row)
      .getAllByRole("button")
      .find((b) => !used.has(b.textContent ?? ""))!;
    used.add(button.textContent ?? "");
    await userEvent.click(button);
  }
  await userEvent.click(
    card.getByRole("tab", { name: "Einzigartige Merkmale" }),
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
}

export async function selectCalling(canvasElement: HTMLElement) {
  const canvas = within(canvasElement);
  const card = within(
    canvas
      .getByRole("heading", { name: calling.name })
      .closest(".MuiCard-root") as HTMLElement,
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
}
