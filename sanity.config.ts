import { visionTool } from '@sanity/vision';
import { type AuthConfig, defineConfig, definePlugin, type WorkspaceOptions } from 'sanity';
import { structureTool } from 'sanity/structure';

import { customPublishAction } from './actions/customPublishAction';
import { structure } from './config/deskStructure';
import { schemaTypes } from './schemas/schema';
import { Dataset, PROSJEKT_ID } from './util/constants';

const sharedConfig = definePlugin({
    name: 'shareConfig',
    plugins: [structureTool({ structure }), visionTool()],
    schema: { types: schemaTypes },
});

// Varsler før publisering når et felt fjernes, siden søknadene kan krasje hvis de leser feltet. Gjelder alle
// arbeidsområder, også prod. Søknadene leser fra prod.
// - Ikke for planlagte utkast. Der ville varselet stoppe Sanitys egen bekreftelse av «Publish now».
// - Feltet `action` beholdes, så Sanity fortsatt kjenner igjen handlingen som «Publish».
const varselVedFjernetFelt: WorkspaceOptions['document'] = {
    actions: (prev, { versionType }) =>
        prev.map(originalAction =>
            originalAction.action === 'publish' && versionType !== 'scheduled-draft'
                ? Object.assign(customPublishAction(originalAction), { action: originalAction.action })
                : originalAction
        ),
};

const auth: AuthConfig = {
    redirectOnSingle: true,
    providers: () => [
        {
            name: 'saml',
            title: 'NAV SSO',
            url: 'https://api.sanity.io/v2021-10-01/auth/saml/login/f3270b37',
            logo: '/static/navlogo.svg',
        },
    ],
    loginMethod: 'dual',
};

export default defineConfig([
    {
        name: 'ks-prod',
        title: 'KS - Produksjon',
        projectId: PROSJEKT_ID,
        dataset: Dataset.KS_PROD,
        basePath: `/${Dataset.KS_PROD}`,
        plugins: [sharedConfig()],
        auth: auth,
        document: varselVedFjernetFelt,
    },
    {
        name: 'ks-test',
        title: 'KS - Test',
        projectId: PROSJEKT_ID,
        dataset: Dataset.KS_TEST,
        basePath: `/${Dataset.KS_TEST}`,
        plugins: [sharedConfig()],
        auth: auth,
        document: varselVedFjernetFelt,
    },
    {
        name: 'ba-prod',
        title: 'BA - Produksjon',
        projectId: PROSJEKT_ID,
        dataset: Dataset.BA_PROD,
        basePath: `/${Dataset.BA_PROD}`,
        plugins: [sharedConfig()],
        auth: auth,
        document: varselVedFjernetFelt,
    },
    {
        name: 'ba-test',
        title: 'BA - Test',
        projectId: PROSJEKT_ID,
        dataset: Dataset.BA_TEST,
        basePath: `/${Dataset.BA_TEST}`,
        plugins: [sharedConfig()],
        auth: auth,
        document: varselVedFjernetFelt,
    },
]);
