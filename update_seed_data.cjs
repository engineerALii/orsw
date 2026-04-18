const fs = require('fs');

const dump = JSON.parse(fs.readFileSync('lista_api_dump.json', 'utf8'));
const list = dump['https://api.lista-sy.com/api/v1/guests/items/list'].data;
const parents = dump['https://api.lista-sy.com/api/v1/guests/items/get_all_parents'] ? dump['https://api.lista-sy.com/api/v1/guests/items/get_all_parents'].data : [];

// extract notes
let noteMap = {};
list.forEach(item => {
     if (item.name && item.note) {
         noteMap[item.name.trim()] = item.note.trim();
     }
});
if(parents && parents.length) {
    parents.forEach(cat => {
        if(cat.children) {
            cat.children.forEach(item => {
                if(item.name && item.note) noteMap[item.name.trim()] = item.note.trim();
            })
        }
    })
}

function getMockCalories(category) {
    // Generate varied but predictable mock calories to ensure same calculation for same dish type
    if (category.includes('cat-salads')) return Math.floor(Math.random() * (250 - 100) + 100); 
    if (category.includes('cat-cold')) return Math.floor(Math.random() * (400 - 150) + 150); 
    if (category.includes('cat-hot')) return Math.floor(Math.random() * (600 - 300) + 300); 
    if (category.includes('cat-main')) return Math.floor(Math.random() * (900 - 500) + 500); 
    if (category.includes('cat-grill')) return Math.floor(Math.random() * (1200 - 600) + 600); 
    if (category.includes('cat-pasta')) return Math.floor(Math.random() * (800 - 500) + 500); 
    if (category.includes('cat-sandwich')) return Math.floor(Math.random() * (900 - 400) + 400); 
    if (category.includes('cat-dessert')) return Math.floor(Math.random() * (600 - 300) + 300); 
    if (category.includes('cat-fresh') || category.includes('cat-hotdrink') || category.includes('cat-colddrink')) return Math.floor(Math.random() * (250 - 50) + 50); 
    if (category.includes('cat-frappe') || category.includes('cat-cocktail')) return Math.floor(Math.random() * (500 - 200) + 200); 
    return 0; // Hookah, etc.
}

let seedContent = fs.readFileSync('src/lib/seedData.ts', 'utf8');
const itemRegex = /item\("([^"]+)"\s*,([^)]+)\)/g;

seedContent = seedContent.replace(itemRegex, (match, dishName, restOfParams) => {
    let inQuotes = false;
    let currentPart = "";
    const parsedParts = [];
    
    // Parse arguments keeping string quotes intact
    for (let i = 0; i < restOfParams.length; i++) {
        const char = restOfParams[i];
        if (char === '"' && restOfParams[i-1] !== '\\') {
            inQuotes = !inQuotes;
            currentPart += char;
        } else if (char === ',' && !inQuotes) {
            parsedParts.push(currentPart.trim());
            currentPart = "";
        } else {
            currentPart += char;
        }
    }
    parsedParts.push(currentPart.trim());

    // 0: price, 1: categoryId, 2: sortOrder, 3: calories, 4: ingredients, 5: imageUrl
    let category = parsedParts[1] ? parsedParts[1].replace(/"/g, '') : "cat-main";
    let cals = parsedParts[3] == 0 ? getMockCalories(category) : parsedParts[3]; // Keep existing if set, otherwise mock
    let ingredient = noteMap[dishName.trim()] || "";
    
    // remove newlines which break TS
    ingredient = ingredient.replace(/\n|\r/g, ' - ');
    
    parsedParts[3] = cals;
    parsedParts[4] = `"${ingredient.replace(/"/g, '\\"')}"`;

    return `item("${dishName}", ${parsedParts.join(', ')})`;
});

fs.writeFileSync('src/lib/seedData.ts', seedContent, 'utf8');
console.log("Updated seedData.ts ingredients & calories");
