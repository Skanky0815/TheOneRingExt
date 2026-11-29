import type { DistinctiveFeature } from "./DistinctiveFeatures.ts";

type ShadowPath = {
  name: string;
  description: string;
};

export type Calling = {
  name: string;
  originalName?: string;
  description: string;
  favoriteSkills: {
    limit: number;
    skills: string[];
  };
  distinctiveFeature: DistinctiveFeature;
  distinctiveFeatureOptions?: readonly string[];
  shadowPath: ShadowPath;
};

const captain: Calling = {
  name: "Befehlshaber",
  description:
    "Wenn die Welt am Rande der Vernichtung steht, so ist es die Pflicht aller, die würdig sind, sich zu erheben und voranzuschreiten, welche Gefahren auch immer auf sie lauern mögen. Du hast dich entschieden, deine Urteilskraft in den Dienst anderer zu stellen und sie in dieser dunklen Stunde anzuführen. Du willst allerdings nicht, das sie deinen Befehlen aus Angst oder Gehorsam folgen - du möchtet, dass sie dir folgen, weil sie dir vertrauen.",
  favoriteSkills: {
    limit: 2,
    skills: ["Ermutigen", "Kriegskunst", "Überreden"],
  },
  distinctiveFeature: {
    name: "Führung",
    description:
      "Du verfügst über die Fähigkeiten, andere bei ihren Taten anzuleiten. Unter Druck wenden sich andere Leute ganz selbstverständlich dir zu.",
  },
  shadowPath: {
    name: "Versuchung der Macht",
    description:
      "Wenn Einzelne eine Machtstellung erhalten - sei es durch Rang, Abstammung oder Wuchs -, könnten sie ihre Selbstherrlichkeit mit dem übergeordneten Wohl der Leute verwechseln, die sie anleiten oder beschützen sollten. Macht ist der Inbegriff der Versuchung und macht es dem Schatten leicht, die Herzen derjenigen zu gewinnen, die danach streben.",
  },
};

const messanger: Calling = {
  name: "Bote",
  description:
    "Die Weisen sind überzeugt, dass böse Zeiten bevorstehen, und um die Hoffnung zu bewahren, müssen alle, die gegen den Feind kämpfen, dies gemeinsam tun. Allerdings sind die Freien Völker durch viele Meilen und Jahrhunderte der Abgeschiedenheit getrennt, und Entfremdung führt zu Misstrauen. Du hast beschlossen, dass es deine Pflicht ist, in ferne Länder zu reisen, Nachrichten zu verbreiten und die Leute vor der drohenden Gefahr zu warnen.",
  favoriteSkills: {
    limit: 2,
    skills: ["Auftreten", "Musizieren", "Reisen"],
  },
  distinctiveFeature: {
    name: "Volkskunde",
    description:
      "Du besitzt einiges an Wissen über viele althergebrachte Sitten, Vorstellungen und Geschichten der unterschiedlichen Gemeinschaften, aus denen sich die Freien Völker zusammensetzen. Dies geht wahrscheinlich auf deine Wanderungen zurück, und diese Informationen helfen dir dabei, wenn du es mit Fremden zu tun hast, dich an einige nützliche Tatsachen über ihr Volk zu erinnern, oder an ein paar Bruchstücke der jeweiligen Sprache.",
  },
  shadowPath: {
    name: "Wandertrieb",
    description:
      "Zwar mag es die Pflicht von Boten sein, in weit entfernte Länder zu reisen, doch birgt dies auch die Gefahr, dass sie niemals einen Ort finden, für den sie wirklich kämpfen würden. Es ist wahr, die Straße gleitet fort und fort, doch wohin dann?",
  },
};

// Eigene Kurzfassungen; Auswahlwerte gemäß bereitgestellten GRW-Fotos S. 45–46.
const scholar: Calling = {
  name: "Gelehrter",
  originalName: "Scholar",
  description:
    "Du suchst Wissen in alten Schriften, Liedern und vergessenen Orten. Deine Erkenntnisse sollen dir und deinen Gefährten den Weg durch eine gefährliche Welt weisen.",
  favoriteSkills: { limit: 2, skills: ["Handwerk", "Rätseln", "Wissen"] },
  distinctiveFeature: {
    name: "Überlieferte Reime",
    description:
      "Du kennst Merkverse, die altes Wissen und wichtige Begebenheiten vor dem Vergessen bewahren.",
  },
  shadowPath: {
    name: "Verlockung der Geheimnisse",
    description:
      "Neugier kann zur Besessenheit werden, wenn du Wissen über Menschen und ihre Bedürfnisse stellst.",
  },
};
const warden: Calling = {
  name: "Hüter",
  originalName: "Warden",
  description:
    "Du stellst dich den Gefahren außerhalb vertrauter Grenzen, damit andere in Sicherheit leben können. Nicht alle, die du beschützt, verstehen deinen einsamen Weg.",
  favoriteSkills: {
    limit: 2,
    skills: ["Heilen", "Verständnis", "Wahrnehmung"],
  },
  distinctiveFeature: {
    name: "Schattenkunde",
    description:
      "Du erkennst Zusammenhänge zwischen den dunklen Mächten und den Gefahren, die sie über Mittelerde bringen.",
  },
  shadowPath: {
    name: "Pfad der Verzweiflung",
    description:
      "Der scheinbar übermächtige Feind kann Zweifel daran wecken, ob du die dir Anvertrauten beschützen kannst.",
  },
};
const treasureHunter: Calling = {
  name: "Schatzsucher",
  originalName: "Treasure Hunter",
  description:
    "Verborgene Kostbarkeiten und die Überreste vergangener Reiche locken dich auf die Straße. Um sie wiederzufinden, wagst du dich auch an Orte, die andere meiden.",
  favoriteSkills: {
    limit: 2,
    skills: ["Erkunden", "Heimlichkeit", "Untersuchen"],
  },
  distinctiveFeature: {
    name: "Diebstahl",
    description:
      "Du kennst dich mit Taschendiebstahl, Schlössern und dem Eindringen in geschützte Bereiche aus.",
  },
  shadowPath: {
    name: "Drachenkrankheit",
    description:
      "Das Streben nach Reichtum kann dich immer stärker an deinen Besitz binden und von deinen Gefährten entfremden.",
  },
};
const champion: Calling = {
  name: "Streiter",
  originalName: "Champion",
  description:
    "Du trittst den Feinden der Freien Völker entschlossen entgegen. Wo sie sich verbergen oder andere bedrohen, suchst du den Kampf und stellst deine Stärke in den Dienst deiner Überzeugungen.",
  favoriteSkills: { limit: 2, skills: ["Athletik", "Beeindrucken", "Jagen"] },
  distinctiveFeature: {
    name: "Feindwissen",
    description:
      "Wähle eine Feindart. Du kennst ihre Eigenschaften, Gewohnheiten, Stärken und Schwächen.",
  },
  distinctiveFeatureOptions: [
    "Böse Menschen",
    "Orks",
    "Spinnen",
    "Trolle",
    "Warge",
    "Untote",
  ],
  shadowPath: {
    name: "Fluch der Rache",
    description:
      "Gekränkter Stolz und Widerstand können deinen Kampfeswillen in immer heftigere Vergeltung verwandeln.",
  },
};

export function callingFeatureName(
  calling: Calling,
  specialization?: string,
): string {
  return calling.distinctiveFeatureOptions?.includes(specialization ?? "")
    ? `${calling.distinctiveFeature.name}: ${specialization}`
    : calling.distinctiveFeature.name;
}

export const Callings: Calling[] = [
  captain,
  messanger,
  scholar,
  warden,
  treasureHunter,
  champion,
];
