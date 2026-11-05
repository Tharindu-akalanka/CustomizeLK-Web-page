export type UploadedArtwork = { data: string; name: string; ratio: number };

export async function sampleArtwork() {
    const response = await fetch("/logo.png");
    if (!response.ok) throw new Error("The sample could not be loaded.");
    return readArtwork(new File([await response.blob()], "CustomizeLK-sample.png", { type: "image/png" }));
}

export async function readArtwork(file: File): Promise<UploadedArtwork> {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
        throw new Error("Choose a PNG, JPG or WebP image under 10 MB.");
    }
    const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("This file could not be read."));
        reader.readAsDataURL(file);
    });
    const ratio = await new Promise<number>((resolve, reject) => {
        const img = new Image();
        img.onload = () => img.naturalWidth * img.naturalHeight <= 40000000 && img.naturalHeight > 0
            ? resolve(img.naturalWidth / img.naturalHeight)
            : reject(new Error("Choose an image smaller than 40 megapixels."));
        img.onerror = () => reject(new Error("This image could not be opened."));
        img.src = data;
    });
    return { data, name: file.name, ratio };
}

export async function downloadMockup(svg: SVGSVGElement, filename: string, width: number, height: number) {
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("width", String(width));
    copy.setAttribute("height", String(height));
    copy.querySelectorAll("[data-preview-guide]").forEach(node => node.remove());
    await Promise.all(Array.from(copy.querySelectorAll("image")).map(async image => {
        const href = image.getAttribute("href");
        if (!href || href.startsWith("data:")) return;
        const response = await fetch(href);
        if (!response.ok) throw new Error("The mockup image could not be loaded. Try again.");
        const blob = await response.blob();
        const data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
        image.setAttribute("href", data);
    }));
    const source = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" }));
    try {
        const img = new Image();
        await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = reject; img.src = source; });
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Preview export is unavailable in this browser.");
        ctx.drawImage(img, 0, 0, width, height);
        const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Preview unavailable")), "image/png"));
        const url = URL.createObjectURL(png);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
    } finally {
        URL.revokeObjectURL(source);
    }
}
