// This file is never changed by teaching-dev.
// Use it to override or extend your app configuration.
import { VersionOptions } from '@docusaurus/plugin-content-docs';
import type { PluginOptions as PyodidePluginOptions } from '@tdev/pyodide-code/plugin';
import { SiteConfigProvider } from '@tdev/siteConfig/siteConfig';
import path from 'node:path';
import type { Pluggable } from 'unified';
import { DevDocsNavbarItem } from './navbarItems';
import { githubCmsConfig } from './packages/hfr/github-cms/plugin';
import enumerateAnswersPlugin from './src/plugins/remark-enumerate-components/plugin';
import {
    enumerateAnswersPluginConfig,
    enumerateAnswersPluginOptions,
    recommendedBeforeDefaultRemarkPlugins,
    recommendedRehypePlugins,
    recommendedRemarkPlugins
} from './src/siteConfig/markdownPluginConfigs';
import {
    accountSwitcher,
    loginProfileButton,
    personalSpaceOverlay,
    requestTarget,
    taskStateOverview
} from './src/siteConfig/navbarItems';
import { brythonCodePluginConfig } from './src/siteConfig/pluginConfigs';
import versions from './versions.json' with { type: 'json' };
const SCAVENGER_API_BASE_URL = process.env.SCAVENGER_API_BASE_URL;
const DIRECTUS_URL = process.env.DIRECTUS_URL;

const GIT_COMMIT_SHA = process.env.GITHUB_SHA || Math.random().toString(36).substring(7);

const ADMONITION_CONFIG = {
    admonitions: {
        keywords: ['aufgabe', 'insight', 'key', 'definition', 'tip', 'info', 'note'],
        extendDefaults: true
    }
};

const enumerateAnswersWithSelfCheckPluginConfig = [
    enumerateAnswersPlugin,
    {
        // highlight-next-line
        componentsToEnumerate: [...enumerateAnswersPluginOptions.componentsToEnumerate, 'SelfCheckTaskState']
    }
] satisfies Pluggable;

const remarkPlugins = recommendedRemarkPlugins.map((plugin) =>
    plugin === enumerateAnswersPluginConfig ? enumerateAnswersWithSelfCheckPluginConfig : plugin
);

const VERSIONS: { [version: string]: VersionOptions } = {
    current: {
        label: 'Material',
        banner: 'none'
    }
};
if (!process.env.DOCS_ONLY) {
    versions.forEach((version) => {
        VERSIONS[version] = {
            label: version,
            banner: 'none',
            badge: false
        };
    });
}

const getSiteConfig: SiteConfigProvider = () => {
    const cmsConfig = githubCmsConfig({
        pages: {},
        remarkPlugins: remarkPlugins,
        rehypePlugins: recommendedRehypePlugins,
        beforeDefaultRemarkPlugins: recommendedBeforeDefaultRemarkPlugins,
        devOnly: true
    });
    return {
        title: 'Informatik F. Metz',
        tagline: 'Informatik',
        url: 'https://metz.gbsl.website',
        siteStyles: ['website/css/custom.scss'],
        navbarItems: [
            taskStateOverview,
            DevDocsNavbarItem,
            accountSwitcher,
            requestTarget,
            personalSpaceOverlay,
            loginProfileButton
        ].filter((item) => !!item),
        footer: {
            style: 'dark',
            links: [
                {
                    title: 'Tools',
                    items: [
                        {
                            label: 'Thonny',
                            to: 'https://thonny.org/'
                        },
                        {
                            label: 'VS Code',
                            to: 'https://code.visualstudio.com/'
                        },
                        {
                            label: 'Python',
                            to: 'https://www.python.org/'
                        }
                    ]
                },
                {
                    title: 'Meine Schule',
                    items: [
                        {
                            label: 'Passwort Zurücksetzen',
                            to: 'https://password.edubern.ch/'
                        },
                        {
                            label: 'Office 365',
                            to: 'https://office.com'
                        },
                        {
                            label: 'GBSL',
                            to: 'https://gbsl.ch'
                        },
                        {
                            label: 'Intranet',
                            to: 'https://erzbe.sharepoint.com/sites/GYMB/gbs'
                        },
                        {
                            label: 'Stundenplan',
                            to: 'https://mese.webuntis.com/WebUntis/?school=gym_Biel-Bienne#/basic/main'
                        },
                        {
                            label: '🧑🏽‍💻 Anleitungen BYOD / ICT',
                            to: 'https://ict.gbsl.website/'
                        },
                        {
                            label: '⛑️ IT-Support für Schüler*innen',
                            to: 'mailto:ithelp@bernedu.ch'
                        }
                    ]
                }
            ],
            copyright: `<a class="footer__link-item" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de">
                          <img src="/img/by-nc-sa.eu.svg" alt="CC-BY-NC-SA">© ${new Date().getFullYear()} Friederike Metz</a> | Ausnahmen sind gekennzeichnet.<br/>
                          <a class="badge badge--primary" href="https://github.com/GBSL-Informatik/inf-metz-26/commits/${GIT_COMMIT_SHA}">
                            ᚶ ${GIT_COMMIT_SHA.substring(0, 7)}</a>`
        },
        onBrokenLinks: 'warn',
        personalSpaceDocRootId: 'c3d604b1-deca-40c6-a6ae-66b74aac4f4f',
        themeConfig: {
            algolia: {
                appId: 'IBFQCQ41RR',
                apiKey: '8f66624ab045c6c9a2e062cf46ee6474',
                indexName: 'Unterrichtswebseite',
                searchPagePath: 'search'
            }
        },
        gitHub: {
            orgName: 'GBSL-Informatik',
            projectName: 'inf-metz-26'
        },
        showEditThisPage: 'teachers',
        showEditThisPageOptions: ['github', 'github-dev', 'cms'],
        editThisPageCmsUrl: 'https://teaching-dev.gbsl.website/cms',
        editThisPageCmsNewTab: true,
        tdevConfig: {
            taskStateOverview: {
                hideTeachers: true
            },
            excalidraw: {
                excalidoc: true
            }
        },
        transformers: {
            customFields: (current: Record<string, unknown> | undefined) => ({
                ...(current || {}),
                SCAVENGER_API_BASE_URL,
                DIRECTUS_URL
            })
        },
        remarkPlugins: remarkPlugins,
        plugins: [
            brythonCodePluginConfig(),
            [
                require.resolve('@tdev/pyodide-code/plugin'),
                {
                    extensions: [path.join(__dirname, 'website/pyodide/clock')]
                } satisfies PyodidePluginOptions
            ],
            ...cmsConfig.plugins
        ],
        docs: {
            ...ADMONITION_CONFIG,
            versions: VERSIONS,
            lastVersion: 'current',
            routeBasePath: '/',
            exclude: process.env.NODE_ENV === 'production' ? ['tdev/**'] : [],
            showLastUpdateTime: true,
            includeCurrentVersion: true,
            sidebarCollapsible: true
        },
        pages: ADMONITION_CONFIG,
        dynamicRoutes: [...cmsConfig.dynamicRoutes],
        apiDocumentProviders: [
            require.resolve('@tdev/netpbm-graphic/register'),
            require.resolve('@tdev/text-message/register'),
            require.resolve('@tdev/pyodide-code/register'),
            require.resolve('@tdev/brython-code/register'),
            require.resolve('@tdev/page-read-check/register'),
            ...cmsConfig.apiDocumentProviders
        ]
    };
};

export default getSiteConfig;
