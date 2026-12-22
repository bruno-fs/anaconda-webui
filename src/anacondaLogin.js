/*
 * Copyright (C) 2026 Red Hat, Inc.
 * SPDX-License-Identifier: LGPL-2.1-or-later
 */
import cockpit from "cockpit";

import "cockpit-dark-theme";

import React from "react";
import { createRoot } from "react-dom/client";

import { convertToCockpitLang } from "./helpers/language.js";

import { LoginPage } from "./components/login/LoginPage.jsx";

import "./components/app.scss";
import "../pkg/lib/patternfly/patternfly-6-cockpit.scss";
import "../pkg/lib/patternfly/patternfly-6-overrides.scss";

function loadLoginPoScript (lang) {
    return new Promise((resolve) => {
        const script = document.createElement("script");
        script.src = `cockpit/static/po.anaconda.${lang}.js`;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
    });
}

async function loadLoginPo () {
    const seen = new Set();
    const candidates = [];
    const addCandidates = (raw) => {
        if (!raw) return;
        const norm = raw.replace("-", "_");
        for (const v of [norm, norm.split("_")[0], raw.split("-")[0]]) {
            if (v && !seen.has(v)) {
                seen.add(v);
                candidates.push(v);
            }
        }
    };
    addCandidates(cockpit.language);
    addCandidates(navigator.language);
    for (const lang of candidates) {
        if (lang.toLowerCase().startsWith("en")) continue;
        const ok = await loadLoginPoScript(lang);
        if (ok) return;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await loadLoginPo();
    const root = createRoot(document.getElementById("app"));
    root.render(<LoginPage />);
    document.documentElement.setAttribute("dir", cockpit.language_direction);
    document.documentElement.setAttribute("lang", convertToCockpitLang({ lang: cockpit.language }));
});

window.addEventListener("cockpit-lang", () => {
    document.documentElement.setAttribute("lang", convertToCockpitLang({ lang: cockpit.language }));
    if (cockpit.language_direction) {
        document.documentElement.setAttribute("dir", cockpit.language_direction);
    }
});
