const fs = require('fs');

const dump = JSON.parse(fs.readFileSync('lista_api_dump.json', 'utf8'));
const parents = dump['https://api.lista-sy.com/api/v1/guests/items/get_all_parents'].data;

const matchCategory = (catName) => {
    const n = catName.trim().toLowerCase();
    if (n.includes('سلطات')) return 'cat-salads';
    if (n.includes('باردة') && n.includes('مقبلات')) return 'cat-cold';
    if (n.includes('ساخنة') && n.includes('مقبلات')) return 'cat-hot';
    if (n.includes('رئيسية')) return 'cat-main';
    if (n.includes('مشاوي')) return 'cat-grill';
    if (n.includes('باستا')) return 'cat-pasta';
    if (n.includes('ساندويش')) return 'cat-sandwich';
    if (n.includes('حلويات')) return 'cat-dessert';
    if (n.includes('عصائر')) return 'cat-fresh';
    if (n.includes('كوكتيلات')) return 'cat-cocktail';
    if (n.includes('فراب') || n.includes('ميلك')) return 'cat-frappe';
    if (n.includes('ساخنة') && n.includes('مشروبات')) return 'cat-hotdrink';
    if (n.includes('بارده') && n.includes('مشروبات')) return 'cat-colddrink';
    if (n.includes('اراكيل') || n.includes('أراكيل')) return 'cat-hookah';
    return 'cat-main';
};

const oldSeedPath = 'src/lib/seedData.ts';

let newItemsStrings = [];
let sortOrderCounter = 1;

parents.forEach(cat => {
    let catId = matchCategory(cat.name);
    
    if (cat.children && Array.isArray(cat.children)) {
        cat.children.forEach(itemConfig => {
            let price = itemConfig.price1 || 0;
            let nameAr = itemConfig.name ? itemConfig.name.replace(/["\n\\]/g, '') : "عنصر مجهول";
            let imgUrl = "LOGO";
            
            // Parse Image
            try {
                if (itemConfig.images) {
                    let imgArr = JSON.parse(itemConfig.images);
                    if (imgArr.length > 0) {
                        imgUrl = `"https://menu-image.fra1.digitaloceanspaces.com/${imgArr[0]}"`;
                    }
                }
            } catch(e) {}
            
            // Fallback if no valid img
            if (imgUrl === 'LOGO') {
               newItemsStrings.push(`  item("${nameAr}", ${price}, "${catId}", ${sortOrderCounter++}, 0, "")`);
            } else {
               newItemsStrings.push(`  item("${nameAr}", ${price}, "${catId}", ${sortOrderCounter++}, 0, "", ${imgUrl})`);
            }
        });
    }
});

let seeDataContent = fs.readFileSync(oldSeedPath, 'utf8');

const startTag = 'export const seedMenuItems: MenuItem[] = [';
const endTag = '];';
const startIndex = seeDataContent.indexOf(startTag);
const lastIndex = seeDataContent.indexOf(endTag, startIndex);

if (startIndex !== -1 && lastIndex !== -1) {
    const beginning = seeDataContent.substring(0, startIndex + startTag.length);
    const ending = seeDataContent.substring(lastIndex);
    
    let replacement = '\n' + newItemsStrings.join(',\n') + '\n';
    
    fs.writeFileSync(oldSeedPath, beginning + replacement + ending);
    console.log("Successfully replaced seedData.ts with all categories.");
} else {
    console.log("Error finding block to replace.");
}
