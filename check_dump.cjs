const fs = require('fs');
const dump = JSON.parse(fs.readFileSync('lista_api_dump.json', 'utf8'));
const parents = dump['https://api.lista-sy.com/api/v1/guests/items/get_all_parents'].data;

let found = false;
parents.forEach(cat => {
    if (cat.children && Array.isArray(cat.children)) {
        cat.children.forEach(item => {
            if (item.name && item.name.includes("سلطة اورشينا")) {
                console.log("Name:", item.name);
                console.log("Note:", item.note);
                console.log("MoreInfo:", item.moreInfo);
                found = true;
            }
        });
    }
});

if (!found) {
    const list = dump['https://api.lista-sy.com/api/v1/guests/items/list'].data;
    list.forEach(item => {
        if (item.name && item.name.includes("سلطة اورشينا")) {
            console.log("Name:", item.name);
            console.log("Note:", item.note);
            console.log("MoreInfo:", item.moreInfo);
        }
    });
}
