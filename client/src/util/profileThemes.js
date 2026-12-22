export const themePresets = [
    {
        name: "Classic",
        colors: {
            background_color: "#87B5E5",
            surface_color: "#D4D0C8",
            title_bar_color: "#1745A5",
            accent_color: "#151515",
            surface_text_color: "#151515",
            title_bar_text_color: "#FFFFFF"
        }
    },
    {
        name: "Bubblegum",
        colors: {
            background_color: "#FFB6DA",
            surface_color: "#FFD9ED",
            title_bar_color: "#C52D83",
            accent_color: "#42152F",
            surface_text_color: "#42152F",
            title_bar_text_color: "#FFFFFF"
        }
    },
    {
        name: "Cyber",
        colors: {
            background_color: "#071307",
            surface_color: "#152415",
            title_bar_color: "#82ED45",
            accent_color: "#ACF98B",
            surface_text_color: "#D6FBC4",
            title_bar_text_color: "#071307"
        }
    },
    {
        name: "Dreamy",
        colors: {
            background_color: "#C9C4F5",
            surface_color: "#EEE8FF",
            title_bar_color: "#493481",
            accent_color: "#372D54",
            surface_text_color: "#372D54",
            title_bar_text_color: "#F9F5FF"
        }
    },
    {
        name: "It's Not A Phase",
        colors: {
            background_color: "#110E13",
            surface_color: "#271C28",
            title_bar_color: "#FF429D",
            accent_color: "#FFE5F3",
            surface_text_color: "#FFF1F8",
            title_bar_text_color: "#110E13"
        }
    }
];

export const defaultTheme = themePresets.find(
    preset => preset.name === "Bubblegum"
).colors;