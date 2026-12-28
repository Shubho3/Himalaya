import type { CoolerModel, LookColors, SectionId, SiteContent } from "@/content/schema";

export type AdminTabId =
  | "leads"
  | "look"
  | "layout"
  | "brand"
  | "hero"
  | "models"
  | "room"
  | "climate"
  | "build"
  | "order"
  | "faq"
  | "compare"
  | "seo"
  | "backup";

export type FieldKind =
  | "text"
  | "area"
  | "num"
  | "bool"
  | "photo"
  | "range"
  | "color"
  | "pick"
  | "lines"
  | "list";

export interface PickOption {
  value: string | number;
  label: string;
}

export interface ListFieldSpec {
  fixed?: boolean;
  still?: boolean;
  one?: string;
  title: (item: Record<string, unknown>) => string;
  blank?: (base: SiteContent) => Record<string, unknown>;
  fields: AdminField[];
}

export interface AdminField {
  path: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  options?: PickOption[];
  list?: ListFieldSpec;
}

export interface AdminTabDef {
  id: AdminTabId;
  label: string;
  section?: SectionId;
  fields?: AdminField[];
}

export interface PalettePreset {
  id: string;
  label: string;
  colors: (baseLook: LookColors) => LookColors;
}

export const PALETTE_PRESETS: readonly PalettePreset[] = [
  {
    id: "soft",
    label: "Soft (current design)",
    colors: (base) => ({ ...base }),
  },
  {
    id: "softer",
    label: "Softer still",
    colors: () => ({
      hot: "#ffe6b0",
      sky: "#d6ecf6",
      blue: "#5674b3",
      pink: "#b94f7c",
      rose: "#f8e1e8",
      ink: "#333f5e",
    }),
  },
  {
    id: "bright",
    label: "First version, bright",
    colors: () => ({
      hot: "#ffc31f",
      sky: "#93d6f3",
      blue: "#14409b",
      pink: "#d9125f",
      rose: "#f3a9c4",
      ink: "#0f1f4b",
    }),
  },
];

export const SECTION_TITLES: Record<SectionId, string> = {
  home: "Top of page",
  coolers: "Coolers",
  room: "Room finder",
  climate: "Weather check",
  build: "How it's built",
  order: "Order truck",
  compare: "Compare table",
  faq: "Questions",
};

const BRACE_HINT = "Words in {braces} are filled in for you. Keep them.";

const text = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "text",
  hint,
});

const area = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "area",
  hint,
});

const num = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "num",
  hint,
});

const bool = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "bool",
  hint,
});

const photo = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "photo",
  hint,
});

const range = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "range",
  hint,
});

const color = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "color",
  hint,
});

const pick = (path: string, label: string, options: PickOption[]): AdminField => ({
  path,
  label,
  kind: "pick",
  options,
});

const lines = (path: string, label: string, hint?: string): AdminField => ({
  path,
  label,
  kind: "lines",
  hint,
});

const list = (path: string, label: string, spec: ListFieldSpec): AdminField => ({
  path,
  label,
  kind: "list",
  list: spec,
});

function str(item: Record<string, unknown>, key: string): string {
  const val = item[key];
  return typeof val === "string" ? val : "";
}

export const ADMIN_TABS: readonly AdminTabDef[] = [
  { id: "leads", label: "Enquiries" },
  {
    id: "look",
    label: "Colours",
    section: "home",
    fields: [
      color("look.hot", "Warm yellow"),
      color("look.sky", "Sky blue"),
      color("look.blue", "Deep blue", "Room finder and footer background"),
      color("look.pink", "Pink", "Buttons and markers"),
      color("look.rose", "Pale rose", "“How it’s built” background"),
      color("look.ink", "Text and lines"),
    ],
  },
  {
    id: "layout",
    label: "Sections and menu",
    section: "home",
    fields: [
      list("layout", "Sections, in page order", {
        fixed: true,
        title: (x) => {
          const id = str(x, "id") as SectionId;
          return SECTION_TITLES[id] ?? id;
        },
        fields: [
          bool("show", "Show this section"),
          text("menu", "Menu name", "Leave empty to keep it out of the menu"),
        ],
      }),
    ],
  },
  {
    id: "brand",
    label: "Brand and contact",
    section: "home",
    fields: [
      text("brand.name", "Business name"),
      text("brand.script", "Name in Hindi"),
      photo("brand.logo", "Logo", "Leave empty to use the mountain"),
      text("brand.cta", "Button in the header"),
      text("brand.menu", "Menu button on phones"),
      text("contact.phone", "Phone"),
      text(
        "contact.whatsapp",
        "WhatsApp number",
        "With country code, such as 91 and then the number. Customers can then send their order straight to it.",
      ),
      text("contact.email", "Email"),
      area("contact.address", "Address"),
      area("contact.hours", "Opening hours"),
      area("footer.text", "Line in the footer"),
      text("contact.missing", "Note shown until you add contact details"),
    ],
  },
  {
    id: "hero",
    label: "Top of page",
    section: "home",
    fields: [
      text("hero.title", "Headline"),
      area("hero.text", "Text"),
      text("hero.button", "Main button"),
      text("hero.button2", "Second button"),
      photo("hero.photo", "Cooler photo", "Use a cut-out with a transparent background"),
      text("hero.alt", "Photo description", "Read aloud to blind visitors"),
      pick("hero.startSpeed", "Fan speed when the page opens", [
        { value: 0, label: "Off" },
        { value: 1, label: "Low" },
        { value: 2, label: "Medium" },
        { value: 3, label: "High" },
      ]),
      text("hero.off", "Knob: off"),
      text("hero.low", "Knob: low"),
      text("hero.medium", "Knob: medium"),
      text("hero.high", "Knob: high"),
      range(
        "hero.gx",
        "Grille, from the left",
        "Move these if you change the photo, so the ribbons tie on in the right place",
      ),
      range("hero.gy", "Grille, from the top"),
      range("hero.gw", "Grille width"),
      range("hero.gh", "Grille height"),
    ],
  },
  {
    id: "models",
    label: "Coolers",
    section: "coolers",
    fields: [
      text("coolers.title", "Heading"),
      area("coolers.text", "Text"),
      list("models", "Coolers", {
        one: "cooler",
        title: (x) => str(x, "name"),
        blank: (base): Record<string, unknown> => {
          const fallbackPhoto = base.models[0]?.photo ?? "";
          const fresh: CoolerModel = {
            id: `m${Date.now()}`,
            name: "New cooler",
            litres: 80,
            area: 600,
            throw: 45,
            watts: 180,
            fan: "",
            finish: "White",
            dark: false,
            airflow: "",
            pads: "",
            gauge: "",
            best: "",
            text: "",
            photo: fallbackPhoto,
            order: 0,
            show: true,
            extra: [],
          };
          return { ...fresh };
        },
        fields: [
          bool("show", "Show on the site"),
          text("name", "Name"),
          photo("photo", "Photo", "Use a cut-out with a transparent background"),
          text("best", "Best for"),
          area("text", "Description"),
          num("litres", "Tank, litres"),
          num("area", "Largest room, sq ft", "The room finder uses this"),
          num("throw", "Air throw, ft"),
          num("watts", "Power, watts", "Running cost uses this"),
          text("airflow", "Air delivery, m³/hr"),
          text("fan", "Fan size"),
          text("finish", "Finish"),
          bool("dark", "Draw it black on the truck and room plan"),
          text("pads", "Cooling pads"),
          text("gauge", "Water level indicator"),
          num("order", "Already on the truck"),
          list("extra", "Extra specs", {
            one: "spec",
            title: (x) => str(x, "label"),
            blank: () => ({ label: "New spec", value: "" }),
            fields: [text("label", "Name"), text("value", "Value")],
          }),
        ],
      }),
      list("specs", "Spec names and wording", {
        fixed: true,
        title: (x) => str(x, "label"),
        fields: [
          text("label", "Name"),
          text("value", "Wording", "{v} is the number or text you entered"),
          bool("show", "Show in the compare table"),
          bool("card", "Show under the selected cooler"),
        ],
      }),
      text("compare.reach", "Air throw line", BRACE_HINT),
    ],
  },
  {
    id: "room",
    label: "Room finder",
    section: "room",
    fields: [
      text("room.title", "Heading"),
      area("room.text", "Text"),
      num("room.startLength", "Starting length, ft"),
      num("room.startWidth", "Starting width, ft"),
      num("room.maxLength", "Longest room, ft"),
      num("room.maxWidth", "Widest room, ft"),
      num("room.startHours", "Starting hours a day"),
      num("room.startRate", "Starting electricity rate"),
      text("room.currency", "Currency sign"),
      text("room.unit", "Length unit"),
      text("room.length", "Length label"),
      text("room.width", "Width label"),
      text("room.hours", "Hours label"),
      text("room.rate", "Rate label"),
      text("room.area", "Area line", BRACE_HINT),
      area("room.fits", "When the air reaches the far wall", BRACE_HINT),
      area("room.short", "When it does not", BRACE_HINT),
      area("room.tip", "Advice shown every time"),
      text("room.cost", "Cost line", BRACE_HINT),
      text("room.units", "Electricity line", BRACE_HINT),
    ],
  },
  {
    id: "climate",
    label: "Weather check",
    section: "climate",
    fields: [
      text("climate.title", "Heading"),
      area("climate.text", "Text"),
      photo("climate.photo", "Pad photo"),
      num("climate.startTemp", "Starting temperature, °C"),
      num("climate.startHum", "Starting humidity, %"),
      num(
        "climate.efficiency",
        "Pad efficiency, %",
        "Change this only to a figure from your pad supplier",
      ),
      list("climate.days", "Quick buttons", {
        one: "button",
        title: (x) => str(x, "label"),
        blank: () => ({ label: "New button", temp: 40, humidity: 25 }),
        fields: [
          text("label", "Label"),
          num("temp", "Temperature, °C"),
          num("humidity", "Humidity, %"),
        ],
      }),
      area("climate.good", "11 degrees cooler or more", BRACE_HINT),
      area("climate.ok", "6 to 10 degrees cooler", BRACE_HINT),
      area("climate.poor", "Under 6 degrees cooler", BRACE_HINT),
      text("climate.inLabel", "Left label"),
      text("climate.outLabel", "Right label"),
      text("climate.tempLabel", "Temperature label"),
      text("climate.humLabel", "Humidity label"),
      area("climate.note", "Small print"),
    ],
  },
  {
    id: "build",
    label: "How it’s built",
    section: "build",
    fields: [
      text("build.title", "Heading"),
      area("build.text", "Text"),
      text("build.slider", "Slider label"),
      list("build.parts", "Parts", {
        fixed: true,
        still: true,
        title: (x) => str(x, "title"),
        fields: [text("title", "Name"), area("text", "Text")],
      }),
      list("build.notes", "Notes below", {
        one: "note",
        title: (x) => str(x, "title"),
        blank: () => ({ title: "New note", text: "" }),
        fields: [text("title", "Heading"), area("text", "Text")],
      }),
    ],
  },
  {
    id: "order",
    label: "Order form",
    section: "order",
    fields: [
      text("order.title", "Heading"),
      text("order.loaded", "Truck line", BRACE_HINT),
      text("order.more", "Added when the truck is full"),
      text("order.empty", "When the truck is empty"),
      text("order.howMany", "Quantity heading"),
      num("order.step", "Units added per tap"),
      area("order.note", "Small print"),
      text("order.add", "Button under a cooler", BRACE_HINT),
      text("order.formTitle", "Form heading"),
      text("order.name", "Name label"),
      text("order.phone", "Phone label"),
      text("order.city", "City label"),
      text("order.buyer", "Buyer label"),
      lines("order.buyers", "Buyer choices", "One on each line"),
      text("order.send", "Send button"),
      text("order.doneTitle", "Heading after sending"),
      area("order.doneText", "Text after sending"),
      text("order.deliver", "Message: city line", BRACE_HINT),
      text("order.buyingFor", "Message: buyer line", BRACE_HINT),
      text("order.total", "Message: total line", BRACE_HINT),
      text("order.whatsapp", "WhatsApp button"),
      text("order.change", "Change button"),
      text("order.errEmpty", "Error: empty truck"),
      text("order.errName", "Error: name", "Follows the word “Add”"),
      text("order.errPhone", "Error: phone", "Follows the word “Add”"),
      text("order.errCity", "Error: city", "Follows the word “Add”"),
    ],
  },
  {
    id: "faq",
    label: "Questions",
    section: "faq",
    fields: [
      text("faq.title", "Heading"),
      list("faq.items", "Questions", {
        one: "question",
        title: (x) => str(x, "q"),
        blank: () => ({ q: "New question", a: "" }),
        fields: [text("q", "Question"), area("a", "Answer")],
      }),
    ],
  },
  {
    id: "compare",
    label: "Compare table",
    section: "compare",
    fields: [
      text("compare.title", "Heading"),
      text("compare.model", "First column name"),
      text("compare.first", "First picker on phones"),
      text("compare.second", "Second picker on phones"),
    ],
  },
  {
    id: "seo",
    label: "Google listing",
    section: "home",
    fields: [
      text("seo.title", "Page title", "Shown in the browser tab and in Google"),
      area("seo.description", "Description", "Used by Google on the live site"),
    ],
  },
  { id: "backup", label: "Backup and reset" },
];
