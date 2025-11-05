import mongoose from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
// Import your NEW lookup models
import CountryModel from '../models/Countries';
import StateModel from '../models/States';
import DistrictModel from '../models/Districts';
import VisaTypeModel from '../models/VisaTypes';
import VisaSubtypeModel from '../models/VisaSubTypes';
// import PurposeCodeModel from '../models/PurposeCode'; // Assuming you created this
// import SpecialCategoryModel from '../models/SpecialCategory'; // Assuming you created this
import { generateUUID } from '../utils/idHelpers';

// --- CONFIGURATION ---
// PLACE YOUR JSON FILES IN A 'data' FOLDER AT THE PROJECT ROOT
const DATA_DIR = path.resolve(process.cwd(), './data');
const ALL_SELECTS_PATH = path.join(DATA_DIR, 'frro_all_selects.json');
const STATE_DISTRICTS_PATH = path.join(DATA_DIR, 'frro_state_districts.json');
const VISA_SUBTYPES_PATH = path.join(DATA_DIR, 'frro_visa_subtypes.json');

// --- HTML PARSER (same as before) ---
function parseOptionsFromHtml(htmlString: string): { value: string; text: string }[] {
    const optionsRegex = /<option\s+[^>]*value=['"](.*?)['"][^>]*>(.*?)<\/option>/gis;
    const matches = [...htmlString.matchAll(optionsRegex)];
    const parsedOptions = [];
    for (const match of matches) {
        const value = match[1].trim();
        const textContent = match[2].replace(/&nbsp;/g, ' ').trim();
        const normalizedText = textContent.replace(/\s+/g, ' ').trim();
        if (normalizedText || value) {
            parsedOptions.push({ value, text: normalizedText });
        }
    }
    return parsedOptions.filter(opt => opt.value !== ''); // Remove 'Select' option
}

// --- MAIN SEED FUNCTION ---
// export const runFrroMigrations = async () => {
//     console.log('[Migration] Checking FRRO lookup data...');

//     try {
//         // --- Check if seeding is needed ---
//         const countryCount = await CountryModel.countDocuments();
//         if (countryCount > 0) {
//             console.log('[Migration] FRRO lookup data already seeded. Skipping.');
//             return;
//         }

//         console.log('[Migration] Seeding FRRO lookup data...');

//         // --- Load JSON Data ---
//         const allSelectsData = JSON.parse(await fs.readFile(ALL_SELECTS_PATH, 'utf-8'));
//         const stateDistrictsData = JSON.parse(await fs.readFile(STATE_DISTRICTS_PATH, 'utf-8'));
//         const visaSubtypesData = JSON.parse(await fs.readFile(VISA_SUBTYPES_PATH, 'utf-8'));

//         // --- Seed Countries ---
//         const countries = allSelectsData.applicant_nationality
//             .filter((c: any) => c.value !== '' && c.value !== 'IND')
//             .map((c: any) => ({ _id: generateUUID(), code: c.value, name: c.text })); // Use 'code'
//         if (countries.length > 0) await CountryModel.insertMany(countries);
//         console.log(`[Migration] Seeded ${countries.length} countries.`);

//         // --- Seed States ---
//         const states = allSelectsData.applicant_refstate
//             .filter((s: any) => s.value !== '')
//             .map((s: any) => ({ _id: generateUUID(), code: s.value, name: s.text, countryCode: 'IN' })); // Use 'code'
//         if (states.length > 0) await StateModel.insertMany(states);
//         console.log(`[Migration] Seeded ${states.length} states.`);

//         // --- Seed Districts ---
//         const districtOps = [];
//         for (const stateCode in stateDistrictsData) { // Key is the state 'code'
//             const html = stateDistrictsData[stateCode];
//             const districts = parseOptionsFromHtml(html);
//             for (const dist of districts) {
//                 districtOps.push({
//                     _id: generateUUID(),
//                     code: dist.value, // Use 'code'
//                     name: dist.text,
//                     stateCode: stateCode, // Use state 'code'
//                 });
//             }
//         }
//         if (districtOps.length > 0) await DistrictModel.insertMany(districtOps);
//         console.log(`[Migration] Seeded ${districtOps.length} districts.`);

//         // --- Seed Visa Types ---
//         const visaTypes = allSelectsData.applicant_visatype
//             .filter((vt: any) => vt.value !== '')
//             .map((vt: any) => ({ _id: generateUUID(), code: vt.value, name: vt.text })); // Use 'code'
//         if (visaTypes.length > 0) await VisaTypeModel.insertMany(visaTypes);
//         console.log(`[Migration] Seeded ${visaTypes.length} visa types.`);

//         // --- Seed Visa Subtypes ---
//         const subtypeOps = [];
//         for (const visaTypeCode in visaSubtypesData) { // Key is the visa type 'code'
//             const html = visaSubtypesData[visaTypeCode];
//             const subtypes = parseOptionsFromHtml(html);
//             for (const sub of subtypes) {
//                 subtypeOps.push({
//                     _id: generateUUID(),
//                     code: sub.value, // Use 'code'
//                     name: sub.text,
//                     visaTypeCode: visaTypeCode, // Use visa type 'code'
//                 });
//             }
//         }
//         if (subtypeOps.length > 0) await VisaSubtypeModel.insertMany(subtypeOps);
//         console.log(`[Migration] Seeded ${subtypeOps.length} visa subtypes.`);

//         // --- Seed Purpose Codes ---
//         // const purposes = allSelectsData.applicant_purpovisit
//         //     .filter((p: any) => p.value !== '')
//         //     .map((p: any) => ({ _id: generateUUID(), code: p.value, name: p.text })); // Use 'code'
//         // if (purposes.length > 0) await PurposeCodeModel.insertMany(purposes);
//         // console.log(`[Migration] Seeded ${purposes.length} purpose codes.`);

//         // --- Seed Special Categories ---
//         // const categories = allSelectsData.applicant_special_category
//         //     .filter((c: any) => c.value !== '')
//         //     .map((c: any) => ({ _id: generateUUID(), code: c.value, name: c.text })); // Use 'code'
//         // if (categories.length > 0) await SpecialCategoryModel.insertMany(categories);
//         // console.log(`[Migration] Seeded ${categories.length} special categories.`);

//         console.log('[Migration] FRRO lookup data seeding complete.');

//     } catch (error) {
//         console.error('[Migration] Error during FRRO data seeding:', error);
//     }
// };


export const runFrroMigrations = async () => {
    console.log('[Migration] Checking FRRO lookup data...');
    let needsSeeding = false; // Flag to know if we need to load JSON

    try {
        // --- Check Collections Individually ---
        const checks = [
            { model: CountryModel, name: 'Countries' },
            { model: StateModel, name: 'States' },
            { model: DistrictModel, name: 'Districts' },
            { model: VisaTypeModel, name: 'VisaTypes' },
            { model: VisaSubtypeModel, name: 'VisaSubtypes' },
            // { model: PurposeCodeModel, name: 'PurposeCodes' }, // UNCOMMENT if model exists
            // { model: SpecialCategoryModel, name: 'SpecialCategories' }, // UNCOMMENT if model exists
        ];

        const collectionsToSeed = [];
        for (const check of checks) {
            if ((await check.model.countDocuments()) === 0) {
                console.log(`[Migration] ${check.name} collection is empty. Needs seeding.`);
                collectionsToSeed.push(check.name);
                needsSeeding = true;
            } else {
                console.log(`[Migration] ${check.name} already seeded. Skipping.`);
            }
        }

        // --- Stop if nothing needs seeding ---
        if (!needsSeeding) {
            console.log('[Migration] All FRRO lookup collections are populated.');
            return;
        }

        console.log('[Migration] Loading FRRO JSON data for seeding...');
        const allSelectsData = JSON.parse(await fs.readFile(ALL_SELECTS_PATH, 'utf-8'));
        const stateDistrictsData = JSON.parse(await fs.readFile(STATE_DISTRICTS_PATH, 'utf-8'));
        const visaSubtypesData = JSON.parse(await fs.readFile(VISA_SUBTYPES_PATH, 'utf-8'));
        console.log('[Migration] Data loaded. Seeding required collections...');

        // --- Seed Countries (if needed) ---
        if (collectionsToSeed.includes('Countries')) {
            const countries = allSelectsData.applicant_nationality
                .filter((c: any) => c.value !== '' && c.value !== 'IND')
                .map((c: any) => ({ _id: generateUUID(), code: c.value, name: c.text }));
            if (countries.length > 0) await CountryModel.insertMany(countries);
            console.log(`[Migration] Seeded ${countries.length} countries.`);
        }

        // --- Seed States (if needed) ---
        if (collectionsToSeed.includes('States')) {
            const states = allSelectsData.applicant_refstate
                .filter((s: any) => s.value !== '')
                .map((s: any) => ({ _id: generateUUID(), code: s.value, name: s.text, countryCode: 'IN' }));
            if (states.length > 0) await StateModel.insertMany(states);
            console.log(`[Migration] Seeded ${states.length} states.`);
        }

        // --- Seed Districts (if needed) ---
        if (collectionsToSeed.includes('Districts')) {
            const districtOps = [];
            for (const stateCode in stateDistrictsData) {
                const html = stateDistrictsData[stateCode];
                const districts = parseOptionsFromHtml(html);
                for (const dist of districts) {
                    districtOps.push({
                        _id: generateUUID(),
                        code: dist.value,
                        name: dist.text,
                        stateCode: stateCode,
                    });
                }
            }
            if (districtOps.length > 0) await DistrictModel.insertMany(districtOps);
            console.log(`[Migration] Seeded ${districtOps.length} districts.`);
        }

        // --- Seed Visa Types (if needed) ---
        if (collectionsToSeed.includes('VisaTypes')) {
            const visaTypes = allSelectsData.applicant_visatype
                .filter((vt: any) => vt.value !== '')
                .map((vt: any) => ({ _id: generateUUID(), code: vt.value, name: vt.text }));
            if (visaTypes.length > 0) await VisaTypeModel.insertMany(visaTypes);
            console.log(`[Migration] Seeded ${visaTypes.length} visa types.`);
        }

        // --- Seed Visa Subtypes (if needed) ---
        if (collectionsToSeed.includes('VisaSubtypes')) {
            const subtypeOps = [];
            for (const visaTypeCode in visaSubtypesData) {
                const html = visaSubtypesData[visaTypeCode];
                const subtypes = parseOptionsFromHtml(html);
                for (const sub of subtypes) {
                    subtypeOps.push({
                        _id: generateUUID(),
                        code: sub.value,
                        name: sub.text,
                        visaTypeCode: visaTypeCode,
                    });
                }
            }
            if (subtypeOps.length > 0) await VisaSubtypeModel.insertMany(subtypeOps);
            console.log(`[Migration] Seeded ${subtypeOps.length} visa subtypes.`);
        }

        // --- Seed Purpose Codes (if needed and model exists) ---
        // if (collectionsToSeed.includes('PurposeCodes') && typeof PurposeCodeModel !== 'undefined') {
        //     const purposes = allSelectsData.applicant_purpovisit
        //         .filter((p: any) => p.value !== '')
        //         .map((p: any) => ({ _id: generateUUID(), code: p.value, name: p.text }));
        //     if (purposes.length > 0) await PurposeCodeModel.insertMany(purposes);
        //     console.log(`[Migration] Seeded ${purposes.length} purpose codes.`);
        // }

        // --- Seed Special Categories (if needed and model exists) ---
        // if (collectionsToSeed.includes('SpecialCategories') && typeof SpecialCategoryModel !== 'undefined') {
        //     const categories = allSelectsData.applicant_special_category
        //         .filter((c: any) => c.value !== '')
        //         .map((c: any) => ({ _id: generateUUID(), code: c.value, name: c.text }));
        //     if (categories.length > 0) await SpecialCategoryModel.insertMany(categories);
        //     console.log(`[Migration] Seeded ${categories.length} special categories.`);
        // }

        console.log('[Migration] FRRO lookup data seeding complete for required collections.');

    } catch (error) {
        console.error('[Migration] Error during FRRO data seeding:', error);
    }
};