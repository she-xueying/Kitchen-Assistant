(()=>{"use strict";module.exports=["[project]/app/page.jsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Page
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$recipes$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/recipes.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/storage.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$RecipeList$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/RecipeList.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$RecipeDetail$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/RecipeDetail.jsx [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$AddRecipeForm$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/AddRecipeForm.jsx [app-ssr] (ecmascript)");
// app/page.jsx — 厨房助手主界面（PRD V1.1：左菜谱列表 + 右详情分栏、FR-01~04）
"use client";
;
;
;
;
;
;
;
function Page() {
    const [customRecipes, setCustomRecipes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [selectedId, setSelectedId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$recipes$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BUILTIN_RECIPES"][0].id);
    const [mode, setMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("detail"); // detail | add
    const [storageWarning, setStorageWarning] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false); // 写入失败时提示“本次保存可能无法保留”
    const detailRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    // 挂载时读取本地自定义菜谱（PRD：刷新/重开不丢失）
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const stored = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["loadCustomRecipes"])();
        if (stored.length) {
            setCustomRecipes(stored);
        }
    }, []);
    const allRecipes = [
        ...__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$recipes$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["BUILTIN_RECIPES"],
        ...customRecipes
    ];
    const selected = allRecipes.find((r)=>r.id === selectedId) || allRecipes[0];
    // 切换菜谱 / 切换视图：详情区滚动重置到顶部（PRD FR-03）
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        detailRef.current?.scrollTo({
            top: 0
        });
    }, [
        selectedId,
        mode
    ]);
    function handleSelect(id) {
        setSelectedId(id);
        setMode("detail");
    }
    function handleAddRecipe(recipe) {
        const next = [
            ...customRecipes,
            recipe
        ];
        setCustomRecipes(next);
        const ok = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["saveCustomRecipes"])(next);
        setStorageWarning(!ok); // 本地存储写入失败（隐私模式/配额）：提示可继续使用
        setSelectedId(recipe.id);
        setMode("detail");
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
        className: "app-shell",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$RecipeList$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                recipes: allRecipes,
                selectedId: mode === "add" ? "" : selectedId,
                onSelect: handleSelect,
                onAdd: ()=>setMode("add")
            }, void 0, false, {
                fileName: "[project]/app/page.jsx",
                lineNumber: 50,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "detail-panel",
                ref: detailRef,
                children: mode === "add" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$AddRecipeForm$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                    existingCount: customRecipes.length,
                    onCancel: ()=>setMode("detail"),
                    onSave: handleAddRecipe
                }, void 0, false, {
                    fileName: "[project]/app/page.jsx",
                    lineNumber: 58,
                    columnNumber: 11
                }, this) : selected ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                    children: [
                        storageWarning ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "form-warn",
                            style: {
                                marginBottom: 14
                            },
                            children: "上次保存未能写入本地存储（可能是浏览器隐私模式），本次会话内可正常使用，刷新后可能无法保留。"
                        }, void 0, false, {
                            fileName: "[project]/app/page.jsx",
                            lineNumber: 66,
                            columnNumber: 15
                        }, this) : null,
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$RecipeDetail$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            recipe: selected
                        }, void 0, false, {
                            fileName: "[project]/app/page.jsx",
                            lineNumber: 70,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/app/page.jsx",
                    lineNumber: 64,
                    columnNumber: 11
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "tips-box",
                    children: "暂无菜谱"
                }, void 0, false, {
                    fileName: "[project]/app/page.jsx",
                    lineNumber: 73,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/app/page.jsx",
                lineNumber: 56,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/app/page.jsx",
        lineNumber: 49,
        columnNumber: 5
    }, this);
}
}),"[project]/components/AddRecipeForm.jsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>AddRecipeForm
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/storage.js [app-ssr] (ecmascript)");
// components/AddRecipeForm.jsx — FR-04 自定义菜谱录入表单（右侧面板内展开，非弹窗）
"use client";
;
;
;
const DIFFICULTIES = [
    "简单",
    "中等",
    "较难"
];
const emptyIngredient = ()=>({
        name: "",
        num: "",
        unit: "克",
        note: ""
    });
function AddRecipeForm({ existingCount, onCancel, onSave }) {
    const [name, setName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [difficulty, setDifficulty] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("中等");
    const [cookTime, setCookTime] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [servings, setServings] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [flavor, setFlavor] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [tips, setTips] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [dishImage, setDishImage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const [ings, setIngs] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([
        emptyIngredient(),
        emptyIngredient(),
        emptyIngredient()
    ]);
    const [steps, setSteps] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([
        {
            text: "",
            image: ""
        }
    ]);
    const [errors, setErrors] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [warn, setWarn] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])("");
    const heroInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    // ── 成品图上传（JPG/PNG/WebP ≤5MB，超限自动压缩） ──
    async function handleHeroFile(e) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        const err = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateImageFile"])(file);
        if (err && !file.size) {
            setErrors([
                err
            ]);
            return;
        }
        if (err) setWarn(err);
        try {
            setDishImage(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["compressImage"])(file, 900, 0.82));
        } catch  {
            setErrors([
                "图片读取失败，请换一张重试"
            ]);
        }
    }
    // ── 步骤图上传 ──
    async function handleStepFile(idx, e) {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;
        const err = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["validateImageFile"])(file);
        if (err) setWarn(err);
        try {
            const dataUrl = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["compressImage"])(file, 640, 0.78);
            setSteps((prev)=>prev.map((s, i)=>i === idx ? {
                        ...s,
                        image: dataUrl
                    } : s));
        } catch  {
            setErrors([
                "图片读取失败，请换一张重试"
            ]);
        }
    }
    // ── 校验（PRD FR-04：菜名非空、至少 1 条步骤；食材用量为空提示补全） ──
    function validate() {
        const errs = [];
        if (!name.trim()) errs.push("请填写菜名");
        if (steps.length === 0 || steps.every((s)=>!s.text.trim())) errs.push("请至少填写 1 条烹饪步骤");
        const badIng = ings.find((g)=>g.name.trim() && (!g.num.trim() || !g.unit));
        if (badIng) errs.push('食材"' + badIng.name + '"的用量未填写，请补全克数或勺数');
        const halfRow = ings.find((g)=>!g.name.trim() && (g.num.trim() || g.note.trim()));
        if (halfRow) errs.push("有食材行只填了用量/备注，请补全食材名称或删除该行");
        return errs;
    }
    function handleSubmit() {
        const errs = validate();
        setErrors(errs);
        if (errs.length) return;
        const recipe = {
            id: `custom-${existingCount + 1}-${Date.now().toString(36)}`,
            name: name.trim(),
            difficulty,
            cookTime: cookTime.trim() || "时长自定",
            servings: servings.trim() || "份量自定",
            flavor: flavor.trim() || "私家口味",
            dishImage,
            source: "custom",
            createdAt: new Date().toISOString(),
            ingredients: ings.filter((g)=>g.name.trim()).map((g)=>({
                    name: g.name.trim(),
                    amount: `${g.num.trim()} ${g.unit}`,
                    note: g.note.trim()
                })),
            steps: steps.filter((s)=>s.text.trim()).map((s)=>({
                    text: s.text.trim(),
                    image: s.image
                })),
            tips: tips.trim()
        };
        onSave(recipe);
    }
    const setIng = (i, key, val)=>setIngs((p)=>p.map((g, j)=>j === i ? {
                    ...g,
                    [key]: val
                } : g));
    const setStep = (i, key, val)=>setSteps((p)=>p.map((s, j)=>j === i ? {
                    ...s,
                    [key]: val
                } : s));
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "form-wrap",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "form-title",
                children: "添加菜品"
            }, void 0, false, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 102,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "form-sub",
                children: "录入你的拿手菜：保存后与内置菜谱一样，点击即可查看食材与步骤。"
            }, void 0, false, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 103,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "field",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field-label",
                        children: "菜品成品图（选填，未上传时显示占位图）"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 106,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hero-upload",
                        onClick: ()=>heroInputRef.current?.click(),
                        role: "button",
                        children: dishImage ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                            src: dishImage,
                            alt: "成品图预览"
                        }, void 0, false, {
                            fileName: "[project]/components/AddRecipeForm.jsx",
                            lineNumber: 112,
                            columnNumber: 24
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: [
                                "点击上传成品图",
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("br", {}, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 112,
                                    columnNumber: 75
                                }, this),
                                "JPG / PNG / WebP"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/AddRecipeForm.jsx",
                            lineNumber: 112,
                            columnNumber: 62
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 107,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        ref: heroInputRef,
                        type: "file",
                        accept: "image/jpeg,image/png,image/webp",
                        hidden: true,
                        onChange: handleHeroFile
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 114,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 105,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "field",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field-label",
                        children: [
                            "菜名",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "req",
                                children: "*"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 118,
                                columnNumber: 42
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 118,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        className: "input",
                        value: name,
                        onChange: (e)=>setName(e.target.value),
                        placeholder: "如：外婆牌辣椒炒肉",
                        maxLength: 30
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 119,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 117,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "row-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field-label",
                                children: "难度"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 124,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                className: "select",
                                value: difficulty,
                                onChange: (e)=>setDifficulty(e.target.value),
                                children: DIFFICULTIES.map((d)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                        value: d,
                                        children: d
                                    }, d, false, {
                                        fileName: "[project]/components/AddRecipeForm.jsx",
                                        lineNumber: 126,
                                        columnNumber: 38
                                    }, this))
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 125,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 123,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field-label",
                                children: "烹饪时长"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 130,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                className: "input",
                                value: cookTime,
                                onChange: (e)=>setCookTime(e.target.value),
                                placeholder: "如：约 25 分钟",
                                maxLength: 20
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 131,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 129,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 122,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "row-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field-label",
                                children: "份量"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 136,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                className: "input",
                                value: servings,
                                onChange: (e)=>setServings(e.target.value),
                                placeholder: "如：2 人份",
                                maxLength: 20
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 137,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 135,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "field",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                className: "field-label",
                                children: "口味描述"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 140,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                className: "input",
                                value: flavor,
                                onChange: (e)=>setFlavor(e.target.value),
                                placeholder: "如：咸香下饭",
                                maxLength: 20
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 141,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 139,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 134,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "field",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field-label",
                        children: [
                            "食材清单",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "req",
                                children: "*"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 146,
                                columnNumber: 44
                            }, this),
                            "（调味料请精确到克数或勺数）"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 146,
                        columnNumber: 9
                    }, this),
                    ings.map((g, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "ing-row",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: "input name",
                                    value: g.name,
                                    onChange: (e)=>setIng(i, "name", e.target.value),
                                    placeholder: "食材名称",
                                    maxLength: 30
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 149,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "amount-wrap",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            className: "input num",
                                            value: g.num,
                                            onChange: (e)=>setIng(i, "num", e.target.value),
                                            placeholder: "用量数字",
                                            inputMode: "decimal",
                                            maxLength: 10
                                        }, void 0, false, {
                                            fileName: "[project]/components/AddRecipeForm.jsx",
                                            lineNumber: 151,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            className: "select unit",
                                            value: g.unit,
                                            onChange: (e)=>setIng(i, "unit", e.target.value),
                                            children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$storage$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["AMOUNT_UNITS"].map((u)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: u,
                                                    children: u
                                                }, u, false, {
                                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                                    lineNumber: 153,
                                                    columnNumber: 42
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/components/AddRecipeForm.jsx",
                                            lineNumber: 152,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 150,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    className: "input note",
                                    value: g.note,
                                    onChange: (e)=>setIng(i, "note", e.target.value),
                                    placeholder: "备注（可空）",
                                    maxLength: 40
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 156,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "row-tools",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "icon-btn",
                                        title: "删除该行",
                                        onClick: ()=>setIngs((p)=>p.filter((_, j)=>j !== i)),
                                        children: "×"
                                    }, void 0, false, {
                                        fileName: "[project]/components/AddRecipeForm.jsx",
                                        lineNumber: 158,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 157,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, i, true, {
                            fileName: "[project]/components/AddRecipeForm.jsx",
                            lineNumber: 148,
                            columnNumber: 11
                        }, this)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "mini-add",
                        onClick: ()=>setIngs((p)=>[
                                    ...p,
                                    emptyIngredient()
                                ]),
                        children: "+ 增加一行食材"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 162,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 145,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "field",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field-label",
                        children: [
                            "烹饪步骤",
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "req",
                                children: "*"
                            }, void 0, false, {
                                fileName: "[project]/components/AddRecipeForm.jsx",
                                lineNumber: 166,
                                columnNumber: 44
                            }, this),
                            "（每步可附一张步骤图）"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 166,
                        columnNumber: 9
                    }, this),
                    steps.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "step-row",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                    className: "textarea",
                                    style: {
                                        flex: 1
                                    },
                                    value: s.text,
                                    onChange: (e)=>setStep(i, "text", e.target.value),
                                    placeholder: `第 ${i + 1} 步做法描述（如火候、时长、用量）`,
                                    maxLength: 300
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 169,
                                    columnNumber: 13
                                }, this),
                                s.image ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                    className: "step-img-thumb",
                                    src: s.image,
                                    alt: "步骤图预览",
                                    onClick: ()=>setStep(i, "image", ""),
                                    title: "点击移除图片"
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 178,
                                    columnNumber: 15
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                    className: "step-img-upload",
                                    title: "上传步骤图（选填）",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "步骤图"
                                        }, void 0, false, {
                                            fileName: "[project]/components/AddRecipeForm.jsx",
                                            lineNumber: 181,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            style: {
                                                fontSize: 11
                                            },
                                            children: "选填"
                                        }, void 0, false, {
                                            fileName: "[project]/components/AddRecipeForm.jsx",
                                            lineNumber: 182,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "file",
                                            accept: "image/jpeg,image/png,image/webp",
                                            hidden: true,
                                            onChange: (e)=>handleStepFile(i, e)
                                        }, void 0, false, {
                                            fileName: "[project]/components/AddRecipeForm.jsx",
                                            lineNumber: 183,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 180,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "row-tools",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        className: "icon-btn",
                                        title: "删除该步",
                                        onClick: ()=>setSteps((p)=>p.filter((_, j)=>j !== i)),
                                        children: "×"
                                    }, void 0, false, {
                                        fileName: "[project]/components/AddRecipeForm.jsx",
                                        lineNumber: 187,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/AddRecipeForm.jsx",
                                    lineNumber: 186,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, i, true, {
                            fileName: "[project]/components/AddRecipeForm.jsx",
                            lineNumber: 168,
                            columnNumber: 11
                        }, this)),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "mini-add",
                        onClick: ()=>setSteps((p)=>[
                                    ...p,
                                    {
                                        text: "",
                                        image: ""
                                    }
                                ]),
                        children: "+ 增加一步"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 191,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 165,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "field",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                        className: "field-label",
                        children: "小贴士（选填）"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 195,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                        className: "textarea",
                        value: tips,
                        onChange: (e)=>setTips(e.target.value),
                        placeholder: "火候提醒、替代食材等",
                        maxLength: 200
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 196,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 194,
                columnNumber: 7
            }, this),
            errors.length > 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "form-error",
                children: errors.map((e, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            "· ",
                            e
                        ]
                    }, i, true, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 201,
                        columnNumber: 33
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 200,
                columnNumber: 9
            }, this) : null,
            warn ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "form-warn",
                children: warn
            }, void 0, false, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 204,
                columnNumber: 15
            }, this) : null,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "form-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn-primary",
                        onClick: handleSubmit,
                        children: "保存并查看"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 207,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "btn-ghost",
                        onClick: onCancel,
                        children: "取消"
                    }, void 0, false, {
                        fileName: "[project]/components/AddRecipeForm.jsx",
                        lineNumber: 208,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 206,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "storage-note",
                children: "菜品保存在本机浏览器中：刷新、重开浏览器不会丢失；清除浏览器数据会连同删除自定义菜谱。"
            }, void 0, false, {
                fileName: "[project]/components/AddRecipeForm.jsx",
                lineNumber: 210,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/AddRecipeForm.jsx",
        lineNumber: 101,
        columnNumber: 5
    }, this);
}
}),"[project]/components/RecipeDetail.jsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>RecipeDetail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$SmartImage$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/SmartImage.jsx [app-ssr] (ecmascript)");
// components/RecipeDetail.jsx — 右侧菜谱详情（FR-02：大图 / 标签 / 食材表 / 左图右文步骤 / 小贴士）
"use client";
;
;
function RecipeDetail({ recipe }) {
    const hasCategory = recipe.ingredients.some((i)=>i.category);
    const colCount = hasCategory ? 4 : 3;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$SmartImage$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                src: recipe.dishImage,
                alt: recipe.name + " 成品图",
                eager: true,
                className: "detail-hero",
                placeholderClass: "detail-hero"
            }, void 0, false, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 12,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "detail-head",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "detail-title",
                        children: [
                            recipe.name,
                            recipe.source === "custom" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "badge-custom",
                                children: "自定义"
                            }, void 0, false, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 17,
                                columnNumber: 41
                            }, this) : null
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 15,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "detail-flavor",
                        children: recipe.flavor || "家常口味"
                    }, void 0, false, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 19,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "tag-row",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "tag",
                                children: [
                                    "难度：",
                                    recipe.difficulty
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 21,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "tag",
                                children: [
                                    "时长：",
                                    recipe.cookTime
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 22,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "tag",
                                children: [
                                    "份量：",
                                    recipe.servings
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 23,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 20,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 14,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "section-title",
                children: "食材清单"
            }, void 0, false, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                className: "ing-table",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                            children: [
                                hasCategory ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    children: "类别"
                                }, void 0, false, {
                                    fileName: "[project]/components/RecipeDetail.jsx",
                                    lineNumber: 31,
                                    columnNumber: 28
                                }, this) : null,
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    children: "食材名称"
                                }, void 0, false, {
                                    fileName: "[project]/components/RecipeDetail.jsx",
                                    lineNumber: 32,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    children: "用量"
                                }, void 0, false, {
                                    fileName: "[project]/components/RecipeDetail.jsx",
                                    lineNumber: 33,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                    children: "备注"
                                }, void 0, false, {
                                    fileName: "[project]/components/RecipeDetail.jsx",
                                    lineNumber: 34,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/RecipeDetail.jsx",
                            lineNumber: 30,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 29,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                        children: recipe.ingredients.map((ing, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                children: [
                                    hasCategory ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "muted",
                                        children: ing.category || "—"
                                    }, void 0, false, {
                                        fileName: "[project]/components/RecipeDetail.jsx",
                                        lineNumber: 40,
                                        columnNumber: 30
                                    }, this) : null,
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        children: ing.name
                                    }, void 0, false, {
                                        fileName: "[project]/components/RecipeDetail.jsx",
                                        lineNumber: 41,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: "amount",
                                        children: ing.amount
                                    }, void 0, false, {
                                        fileName: "[project]/components/RecipeDetail.jsx",
                                        lineNumber: 42,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                        className: ing.note ? "" : "muted",
                                        children: ing.note || "—"
                                    }, void 0, false, {
                                        fileName: "[project]/components/RecipeDetail.jsx",
                                        lineNumber: 43,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, idx, true, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 39,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 37,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 28,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "section-title",
                children: [
                    "烹饪步骤（共 ",
                    recipe.steps.length,
                    " 步）"
                ]
            }, void 0, true, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 49,
                columnNumber: 7
            }, this),
            recipe.steps.map((s, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "step-item",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "step-no",
                            children: i + 1
                        }, void 0, false, {
                            fileName: "[project]/components/RecipeDetail.jsx",
                            lineNumber: 52,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$SmartImage$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                            src: s.image,
                            alt: `第 ${i + 1} 步配图`,
                            className: "step-img",
                            placeholderClass: "step-img"
                        }, void 0, false, {
                            fileName: "[project]/components/RecipeDetail.jsx",
                            lineNumber: 53,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "step-text",
                            children: s.text
                        }, void 0, false, {
                            fileName: "[project]/components/RecipeDetail.jsx",
                            lineNumber: 54,
                            columnNumber: 11
                        }, this)
                    ]
                }, i, true, {
                    fileName: "[project]/components/RecipeDetail.jsx",
                    lineNumber: 51,
                    columnNumber: 9
                }, this)),
            recipe.tips ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Fragment"], {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "section-title",
                        children: "小贴士"
                    }, void 0, false, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 60,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "tips-box",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("b", {
                                children: "小贴士："
                            }, void 0, false, {
                                fileName: "[project]/components/RecipeDetail.jsx",
                                lineNumber: 61,
                                columnNumber: 37
                            }, this),
                            recipe.tips
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/RecipeDetail.jsx",
                        lineNumber: 61,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/RecipeDetail.jsx",
                lineNumber: 59,
                columnNumber: 9
            }, this) : null
        ]
    }, void 0, true, {
        fileName: "[project]/components/RecipeDetail.jsx",
        lineNumber: 11,
        columnNumber: 5
    }, this);
}
}),"[project]/components/RecipeList.jsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>RecipeList
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$SmartImage$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/SmartImage.jsx [app-ssr] (ecmascript)");
// components/RecipeList.jsx — 左侧菜谱列表（FR-01：缩略图卡片、内置在前 + 自定义在后、底部添加入口）
"use client";
;
;
function RecipeList({ recipes, selectedId, onSelect, onAdd }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        className: "left-panel",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "brand",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "brand-title",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "flame",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                    width: "20",
                                    height: "20",
                                    viewBox: "0 0 24 24",
                                    fill: "#E8542F",
                                    style: {
                                        verticalAlign: "-3px",
                                        marginRight: 4
                                    },
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                        d: "M12 2c1.5 3-1 4.5-1 7 0 1.7 1.3 3 3 3 .4 0 .8-.1 1.2-.2-.4 2.6-2.7 5.2-6.2 5.2A6.9 6.9 0 0 1 2 12c0-2.4 1.3-4.5 3.2-5.7-.1 1 .3 1.9 1 2.4C6.5 6.2 8.6 4 12 2zm0 20c-4.4 0-8-3.1-8-7.3 0-.6.5-1 1-1 .4 0 .8.3.9.7.2 3.5 3 5.6 6.1 5.6 1 0 2-.2 2.8-.7C13.5 20.9 12.8 22 12 22z"
                                    }, void 0, false, {
                                        fileName: "[project]/components/RecipeList.jsx",
                                        lineNumber: 13,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/RecipeList.jsx",
                                    lineNumber: 12,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/RecipeList.jsx",
                                lineNumber: 11,
                                columnNumber: 11
                            }, this),
                            "厨房助手"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/RecipeList.jsx",
                        lineNumber: 10,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "brand-sub",
                        children: "家常菜谱 · 备料跟做"
                    }, void 0, false, {
                        fileName: "[project]/components/RecipeList.jsx",
                        lineNumber: 18,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/RecipeList.jsx",
                lineNumber: 9,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "recipe-list",
                children: recipes.map((r)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "recipe-card" + (r.id === selectedId ? " selected" : ""),
                        onClick: ()=>onSelect(r.id),
                        role: "button",
                        "aria-pressed": r.id === selectedId,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$SmartImage$2e$jsx__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"], {
                                src: r.dishImage,
                                alt: r.name,
                                className: "recipe-thumb"
                            }, void 0, false, {
                                fileName: "[project]/components/RecipeList.jsx",
                                lineNumber: 30,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "recipe-card-info",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "recipe-card-name",
                                        children: [
                                            r.name,
                                            r.source === "custom" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "badge-custom",
                                                children: "自定义"
                                            }, void 0, false, {
                                                fileName: "[project]/components/RecipeList.jsx",
                                                lineNumber: 34,
                                                columnNumber: 42
                                            }, this) : null
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/RecipeList.jsx",
                                        lineNumber: 32,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "recipe-card-meta",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: [
                                                    "难度 ",
                                                    r.difficulty
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/RecipeList.jsx",
                                                lineNumber: 37,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: r.cookTime
                                            }, void 0, false, {
                                                fileName: "[project]/components/RecipeList.jsx",
                                                lineNumber: 38,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/RecipeList.jsx",
                                        lineNumber: 36,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/RecipeList.jsx",
                                lineNumber: 31,
                                columnNumber: 13
                            }, this)
                        ]
                    }, r.id, true, {
                        fileName: "[project]/components/RecipeList.jsx",
                        lineNumber: 23,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/components/RecipeList.jsx",
                lineNumber: 21,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                className: "add-btn",
                onClick: onAdd,
                children: "+ 添加菜品"
            }, void 0, false, {
                fileName: "[project]/components/RecipeList.jsx",
                lineNumber: 45,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/RecipeList.jsx",
        lineNumber: 8,
        columnNumber: 5
    }, this);
}
}),"[project]/components/SmartImage.jsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "Placeholder",
    ()=>Placeholder,
    "default",
    ()=>SmartImage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
// components/SmartImage.jsx — 图片组件：懒加载 + 缺失/加载失败统一占位图（PRD 表 3-4）
"use client";
;
function SmartImage({ src, alt, eager = false, className = "", placeholderClass = "" }) {
    if (!src) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(Placeholder, {
        className: placeholderClass
    }, void 0, false, {
        fileName: "[project]/components/SmartImage.jsx",
        lineNumber: 5,
        columnNumber: 20
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
        src: src,
        alt: alt || "",
        className: className,
        loading: eager ? "eager" : "lazy",
        onError: (e)=>{
            const el = e.currentTarget;
            if (!el.dataset.failed) {
                el.dataset.failed = "1";
                el.style.display = "none";
                if (el.nextSibling?.classList?.contains("img-fallback")) {
                    el.nextSibling.style.display = "flex";
                }
            }
        }
    }, void 0, false, {
        fileName: "[project]/components/SmartImage.jsx",
        lineNumber: 7,
        columnNumber: 5
    }, this);
}
function Placeholder({ className = "" }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `img-placeholder ${className}`,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
            viewBox: "0 0 64 64",
            fill: "none",
            xmlns: "http://www.w3.org/2000/svg",
            "aria-label": "暂无图片",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "32",
                    cy: "26",
                    r: "16",
                    stroke: "#C9B7A6",
                    strokeWidth: "3"
                }, void 0, false, {
                    fileName: "[project]/components/SmartImage.jsx",
                    lineNumber: 30,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                    cx: "32",
                    cy: "26",
                    r: "8",
                    stroke: "#C9B7A6",
                    strokeWidth: "2.5"
                }, void 0, false, {
                    fileName: "[project]/components/SmartImage.jsx",
                    lineNumber: 31,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                    d: "M8 52 L18 42 M56 52 L46 42",
                    stroke: "#C9B7A6",
                    strokeWidth: "3",
                    strokeLinecap: "round"
                }, void 0, false, {
                    fileName: "[project]/components/SmartImage.jsx",
                    lineNumber: 32,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/SmartImage.jsx",
            lineNumber: 29,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/SmartImage.jsx",
        lineNumber: 28,
        columnNumber: 5
    }, this);
}
}),"[project]/lib/recipes.js [app-ssr] (ecmascript)",((__turbopack_context__) => {


// lib/recipes.js — 内置菜谱数据（严格对应 PRD V1.1 附录 A，字段结构见 3.3 数据模型）
// 调味料用量均为精确克数/勺数；勺以瓷勺计（1 瓷勺 ≈ 15 克）
__turbopack_context__.s([
    "BUILTIN_RECIPES",
    ()=>BUILTIN_RECIPES
]);
const BUILTIN_RECIPES = [
    {
        id: "recipe-001",
        name: "红烧肉",
        difficulty: "中等",
        cookTime: "约 90 分钟",
        servings: "3-4 人份",
        flavor: "咸甜浓香、肥而不腻",
        dishImage: "/images/hongshaorou.jpg",
        source: "builtin",
        ingredients: [
            {
                name: "五花肉（带皮）",
                amount: "750 克",
                note: "选肥瘦相间、三层分明的整块五花肉"
            },
            {
                name: "冰糖",
                amount: "40 克",
                note: "用于炒糖色"
            },
            {
                name: "生抽",
                amount: "30 克",
                note: "约 2 瓷勺"
            },
            {
                name: "老抽",
                amount: "15 克",
                note: "约 1 瓷勺，用于上色"
            },
            {
                name: "料酒",
                amount: "30 克",
                note: "约 2 瓷勺，焯水与炖煮各用一部分"
            },
            {
                name: "生姜",
                amount: "5 片",
                note: "切厚片"
            },
            {
                name: "大葱",
                amount: "1 根",
                note: "切段"
            },
            {
                name: "八角",
                amount: "2 颗",
                note: ""
            },
            {
                name: "桂皮",
                amount: "1 小段",
                note: "约 5 厘米"
            },
            {
                name: "香叶",
                amount: "2 片",
                note: ""
            },
            {
                name: "热水",
                amount: "1000 毫升",
                note: "炖煮用，需没过肉面"
            }
        ],
        steps: [
            {
                text: "五花肉切成约 3 厘米见方的块，冷水下锅，加入 15 克料酒和 2 片姜，大火煮开后再煮 5 分钟，撇净浮沫，捞出用温水冲净、沥干。",
                image: "/images/a1-s1.jpg"
            },
            {
                text: "炒锅烧热后转小火，放入肉块干煸 3-5 分钟，至表面微黄、煸出部分油脂，盛出备用。",
                image: "/images/a1-s2.jpg"
            },
            {
                text: "锅中留少许底油，放入 40 克冰糖，小火不停搅拌，至冰糖完全融化、糖液呈琥珀色。",
                image: "/images/a1-s3.jpg"
            },
            {
                text: "立即倒入肉块，快速翻炒，使每块肉均匀裹上糖色。",
                image: "/images/a1-s4.jpg"
            },
            {
                text: "加入姜片、葱段、八角、桂皮、香叶，翻炒约 1 分钟炒出香味。",
                image: "/images/a1-s5.jpg"
            },
            {
                text: "沿锅边淋入剩余料酒、生抽、老抽，翻炒均匀。",
                image: "/images/a1-s6.jpg"
            },
            {
                text: "倒入热水，水量没过肉面，大火烧开后转小火，盖上锅盖炖煮约 60 分钟，至筷子可轻松插入肉皮。",
                image: "/images/a1-s7.jpg"
            },
            {
                text: "开盖转大火收汁，其间不断翻动防止粘锅，待汁水浓稠、均匀裹在肉块上即可关火出锅。",
                image: "/images/a1-s8.jpg"
            }
        ],
        tips: "焯水要冷水下锅才能充分去腥；炖煮必须加热水，加冷水会使肉质发紧；收汁阶段不离人，防止糊底。"
    },
    {
        id: "recipe-002",
        name: "红烧猪蹄",
        difficulty: "中等",
        cookTime: "约 120 分钟",
        servings: "3-4 人份",
        flavor: "咸香软糯、胶质浓郁",
        dishImage: "/images/hongshaozhuti.jpg",
        source: "builtin",
        ingredients: [
            {
                name: "猪前蹄",
                amount: "2 只（约 1000 克）",
                note: "请商家代剁成约 6 厘米的段"
            },
            {
                name: "冰糖",
                amount: "30 克",
                note: ""
            },
            {
                name: "生抽",
                amount: "30 克",
                note: "约 2 瓷勺"
            },
            {
                name: "老抽",
                amount: "15 克",
                note: "约 1 瓷勺"
            },
            {
                name: "料酒",
                amount: "40 克",
                note: "焯水与红烧各用 20 克"
            },
            {
                name: "生姜",
                amount: "6 片",
                note: ""
            },
            {
                name: "大葱",
                amount: "1 根",
                note: "切段"
            },
            {
                name: "八角",
                amount: "3 颗",
                note: ""
            },
            {
                name: "桂皮",
                amount: "1 小段",
                note: ""
            },
            {
                name: "香叶",
                amount: "3 片",
                note: ""
            },
            {
                name: "花椒",
                amount: "约 10 粒",
                note: "去腥增香，可选"
            },
            {
                name: "热水",
                amount: "1500 毫升",
                note: "炖煮用，需没过猪蹄"
            }
        ],
        steps: [
            {
                text: "猪蹄残毛用火燎净或用镊子拔净，刮洗后冲净备用。",
                image: "/images/a2-s1.jpg"
            },
            {
                text: "冷水下锅，加 20 克料酒与 3 片姜，大火煮开后再煮 8 分钟，撇净浮沫，捞出温水冲净沥干。",
                image: "/images/a2-s2.jpg"
            },
            {
                text: "炒锅放少许油，小火将 30 克冰糖炒至琥珀色糖液。",
                image: "/images/a2-s3.jpg"
            },
            {
                text: "倒入猪蹄快速翻炒上色，使表面均匀裹糖色。",
                image: "/images/a2-s4.jpg"
            },
            {
                text: "加入姜片、葱段、八角、桂皮、香叶、花椒，翻炒出香料味。",
                image: "/images/a2-s5.jpg"
            },
            {
                text: "淋入剩余料酒、生抽、老抽，翻炒均匀。",
                image: "/images/a2-s6.jpg"
            },
            {
                text: "倒入热水没过猪蹄，大火烧开后转小火，盖盖炖煮约 90 分钟，至猪蹄软糯脱骨。",
                image: "/images/a2-s7.jpg"
            },
            {
                text: "开盖大火收汁至浓稠，关火装盘。",
                image: "/images/a2-s8.jpg"
            }
        ],
        tips: "时间紧张可用高压锅，上汽后压 25-30 分钟再转炒锅收汁；猪蹄油脂较足，收汁时可撇去部分浮油，口感更清爽。"
    },
    {
        id: "recipe-003",
        name: "麻辣香锅",
        difficulty: "简单",
        cookTime: "约 40 分钟",
        servings: "2-3 人份",
        flavor: "麻辣鲜香、食材自由搭配",
        dishImage: "/images/malaxiangguo.jpg",
        source: "builtin",
        ingredients: [
            {
                name: "麻辣香锅酱",
                amount: "80 克",
                note: "市售成品酱料一袋（约 80-100 克）"
            },
            {
                name: "鲜虾",
                amount: "10 只",
                note: "开背去虾线"
            },
            {
                name: "午餐肉",
                amount: "150 克",
                note: "切厚片"
            },
            {
                name: "莲藕",
                amount: "150 克",
                note: "去皮切薄片"
            },
            {
                name: "土豆",
                amount: "150 克",
                note: "切薄片，清水浸泡防氧化"
            },
            {
                name: "莴笋",
                amount: "150 克",
                note: "去皮切滚刀块"
            },
            {
                name: "干木耳",
                amount: "20 克（干重）",
                note: "温水泡发约 30 分钟"
            },
            {
                name: "腐竹",
                amount: "50 克",
                note: "提前泡软切段"
            },
            {
                name: "宽粉",
                amount: "100 克",
                note: "温水泡软"
            },
            {
                name: "大葱",
                amount: "1 段",
                note: "切马蹄块"
            },
            {
                name: "生姜",
                amount: "5 片",
                note: ""
            },
            {
                name: "大蒜",
                amount: "5 瓣",
                note: "拍散"
            },
            {
                name: "干辣椒",
                amount: "15 克",
                note: "剪段"
            },
            {
                name: "花椒",
                amount: "10 克",
                note: ""
            },
            {
                name: "生抽",
                amount: "15 克",
                note: "约 1 瓷勺，调味"
            },
            {
                name: "料酒",
                amount: "15 克",
                note: "约 1 瓷勺，腌虾用"
            },
            {
                name: "白糖",
                amount: "5 克",
                note: "提鲜"
            },
            {
                name: "熟白芝麻",
                amount: "5 克",
                note: "出锅点缀"
            },
            {
                name: "香菜",
                amount: "10 克",
                note: "切段点缀，任选"
            }
        ],
        steps: [
            {
                text: "食材预处理：虾开背去虾线后用料酒抓匀腌 10 分钟；藕、土豆切薄片，土豆片泡水；木耳、腐竹、宽粉提前泡发；午餐肉切厚片。",
                image: "/images/a3-s1.jpg"
            },
            {
                text: "锅中烧水，水开后将藕片、土豆片、莴笋、木耳、宽粉分别焯水至断生，捞出沥干（宽粉断生即可，勿煮过软）。",
                image: "/images/a3-s2.jpg"
            },
            {
                text: "炒锅放约 30 毫升油，小火将虾两面煎至变红盛出；再用锅中余油将午餐肉煎至两面微黄，盛出。",
                image: "/images/a3-s3.jpg"
            },
            {
                text: "锅中补少许油，小火下葱段、姜片、蒜瓣、干辣椒段、花椒，炒出香味。",
                image: "/images/a3-s4.jpg"
            },
            {
                text: "加入麻辣香锅酱，小火炒散炒出红油。",
                image: "/images/a3-s5.jpg"
            },
            {
                text: "转大火，先倒入焯水后的蔬菜类与宽粉，快速翻炒均匀。",
                image: "/images/a3-s6.jpg"
            },
            {
                text: "再倒入虾、午餐肉，调入生抽与白糖，翻炒约 1 分钟至全部食材裹匀酱料。",
                image: "/images/a3-s7.jpg"
            },
            {
                text: "关火出锅，撒上熟白芝麻与香菜即可。",
                image: "/images/a3-s8.jpg"
            }
        ],
        tips: "食材可按冰箱存货自由替换，但注意耐煮的先下、易熟的后下；炒酱料全程小火，避免炒糊发苦。"
    },
    {
        id: "recipe-004",
        name: "麻辣烫",
        difficulty: "简单",
        cookTime: "约 30 分钟",
        servings: "1-2 人份",
        flavor: "麻辣、汤浓料足",
        dishImage: "/images/malatang.jpg",
        source: "builtin",
        // 麻辣烫食材按附录 A.4 带“类别”列（汤底/主料/调味），渲染时显示类别列
        ingredients: [
            {
                name: "火锅底料",
                amount: "60 克",
                note: "红油底料为佳",
                category: "汤底"
            },
            {
                name: "清水或高汤",
                amount: "1200 毫升",
                note: "",
                category: "汤底"
            },
            {
                name: "纯牛奶",
                amount: "100 毫升",
                note: "可选，加后汤色乳白、口感更醇",
                category: "汤底"
            },
            {
                name: "宽粉或粉丝",
                amount: "100 克",
                note: "",
                category: "主料"
            },
            {
                name: "娃娃菜",
                amount: "150 克",
                note: "",
                category: "主料"
            },
            {
                name: "油麦菜或菠菜",
                amount: "100 克",
                note: "",
                category: "主料"
            },
            {
                name: "金针菇",
                amount: "100 克",
                note: "去根撕散",
                category: "主料"
            },
            {
                name: "香菇",
                amount: "4 朵",
                note: "切十字花刀",
                category: "主料"
            },
            {
                name: "冻豆腐或豆腐",
                amount: "150 克",
                note: "冻豆腐吸汁更佳",
                category: "主料"
            },
            {
                name: "腐竹",
                amount: "50 克",
                note: "泡软",
                category: "主料"
            },
            {
                name: "午餐肉",
                amount: "100 克",
                note: "切片",
                category: "主料"
            },
            {
                name: "鱼丸、牛肉丸等丸子",
                amount: "150 克",
                note: "耐煮，先下锅",
                category: "主料"
            },
            {
                name: "鹌鹑蛋",
                amount: "6 个",
                note: "煮熟剥壳，可选",
                category: "主料"
            },
            {
                name: "盐",
                amount: "3 克",
                note: "",
                category: "调味"
            },
            {
                name: "白糖",
                amount: "3 克",
                note: "提鲜",
                category: "调味"
            },
            {
                name: "芝麻酱",
                amount: "30 克",
                note: "约 2 瓷勺，蘸食或调入汤底，可选",
                category: "调味"
            }
        ],
        steps: [
            {
                text: "食材洗净切好：蔬菜撕成适口大小，香菇 4 朵切花刀；耐煮食材（丸子、冻豆腐、香菇）和易熟食材（绿叶菜、粉丝）分开放置。",
                image: "/images/a4-s1.jpg"
            },
            {
                text: "锅中放 10 毫升油，小火将 60 克火锅底料炒化、炒出红油。",
                image: "/images/a4-s2.jpg"
            },
            {
                text: "倒入 1200 毫升清水或高汤，大火烧开后转中火煮 5 分钟让汤底出味；若加牛奶，此时倒入搅匀。",
                image: "/images/a4-s3.jpg"
            },
            {
                text: "先下耐煮食材：丸子、冻豆腐、香菇、腐竹，中火煮 3 分钟。",
                image: "/images/a4-s4.jpg"
            },
            {
                text: "再下宽粉或粉丝，煮 1 分钟。",
                image: "/images/a4-s5.jpg"
            },
            {
                text: "最后下绿叶菜与午餐肉，再煮 1 分钟，至菜叶变软即可。",
                image: "/images/a4-s6.jpg"
            },
            {
                text: "加盐与白糖调味，关火连汤盛出；喜欢麻酱口的可调一碗芝麻酱蘸食。",
                image: "/images/a4-s7.jpg"
            }
        ],
        tips: "底料本身有咸度，加盐前先尝汤；所有食材遵循耐煮先下、易熟后下，绿叶菜最后放才能保持翠绿。"
    }
];
}),"[project]/lib/storage.js [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AMOUNT_UNITS",
    ()=>AMOUNT_UNITS,
    "compressImage",
    ()=>compressImage,
    "loadCustomRecipes",
    ()=>loadCustomRecipes,
    "nextCustomId",
    ()=>nextCustomId,
    "saveCustomRecipes",
    ()=>saveCustomRecipes,
    "validateImageFile",
    ()=>validateImageFile
]);
// lib/storage.js — 自定义菜谱本地存储（PRD FR-04 / 数据持久化）：localStorage + 图片压缩
"use client";
const STORAGE_KEY = "kitchen-assistant:custom-recipes";
function loadCustomRecipes() {
    if ("TURBOPACK compile-time truthy", 1) return [];
    //TURBOPACK unreachable
    ;
}
function saveCustomRecipes(recipes) {
    if ("TURBOPACK compile-time truthy", 1) return false;
    //TURBOPACK unreachable
    ;
}
function nextCustomId(existing) {
    const n = existing.length + 1;
    return `custom-${String(n).padStart(3, "0")}-${Date.now().toString(36)}`;
}
async function compressImage(file, maxPx = 800, quality = 0.8) {
    const bitmap = await new Promise((resolve, reject)=>{
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = ()=>{
            URL.revokeObjectURL(url);
            resolve(img);
        };
        img.onerror = ()=>{
            URL.revokeObjectURL(url);
            reject(new Error("图片读取失败"));
        };
        img.src = url;
    });
    const w = bitmap.naturalWidth, h = bitmap.naturalHeight;
    const scale = Math.min(1, maxPx / Math.max(w, h));
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFF9F2";
    ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(bitmap, 0, 0, cw, ch);
    return canvas.toDataURL("image/jpeg", quality);
}
function validateImageFile(file) {
    if (!file) return null;
    const okType = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ].includes(file.type);
    if (!okType) return "仅支持 JPG / PNG / WebP 格式图片";
    if (file.size > 5 * 1024 * 1024) return "图片超过 5MB，将自动压缩后保存";
    return null;
}
const AMOUNT_UNITS = [
    "克",
    "毫升",
    "瓷勺",
    "茶勺",
    "个",
    "片",
    "颗",
    "朵",
    "根",
    "段",
    "只",
    "袋"
];
})];})()

//# sourceMappingURL=_0o-g7w05vplfy._.js.map