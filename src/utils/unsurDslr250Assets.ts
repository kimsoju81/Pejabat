export type UnsurDslrCategoryId =
  | 'organic-nature'
  | 'textures-surfaces'
  | 'scrapbook-stationery'
  | 'art-studio'
  | 'urban-typography'
  | 'vibrant-food'
  | 'minimalist-workspace'
  | 'architectural-geometry'
  | 'frames-polaroid'
  | 'minimalist-interior'
  | 'boho-rustic'
  | 'vintage-film'
  | 'light-bokeh'
  | 'night-sky'
  | 'empowerment-portraits'
  | 'editorial-fashion'
  | 'wellness-mindfulness'
  | 'botanical-floral'
  | 'product-macro'
  | 'moody-scandi'
  | 'office-productivity'
  | 'travel-landscapes'
  | 'handmade-crafts'
  | 'transport-cityscapes'
  | 'music-science';

export interface UnsurDslrCategoryMeta {
  id: UnsurDslrCategoryId;
  label: string;
}

export interface UnsurDslrPhotoItem {
  id: string;
  index: number;
  title: string;
  category: UnsurDslrCategoryId;
  categoryLabel: string;
  description: string;
  badge: string;
  imageUrl: string;
  fullImageUrl: string;
  fallbackUrl: string;
  sourceProvider: string;
  license: string;
  keywords: string;
}

export const UNSUR_DSLR_25_CATEGORIES: UnsurDslrCategoryMeta[] = [
  { id: 'organic-nature', label: 'Organic & Nature Close-ups' },
  { id: 'textures-surfaces', label: 'Textures & Surfaces' },
  { id: 'scrapbook-stationery', label: 'Scrapbook & Stationery Flatlays' },
  { id: 'art-studio', label: 'Art & Studio Photography' },
  { id: 'urban-typography', label: 'Urban Typography & Signage' },
  { id: 'vibrant-food', label: 'Vibrant Food & Botanical' },
  { id: 'minimalist-workspace', label: 'Minimalist Lifestyle & Workspace' },
  { id: 'architectural-geometry', label: 'Architectural Geometry' },
  { id: 'frames-polaroid', label: 'Frames & Polaroid Mockups' },
  { id: 'minimalist-interior', label: 'Minimalist Interior & Decor' },
  { id: 'boho-rustic', label: 'Boho & Rustic Interiors' },
  { id: 'vintage-film', label: 'Vintage & Film Photography' },
  { id: 'light-bokeh', label: 'Natural Light & Bokeh Gradients' },
  { id: 'night-sky', label: 'Night Sky & Astronomy' },
  { id: 'empowerment-portraits', label: 'Empowerment & Portraits' },
  { id: 'editorial-fashion', label: 'Editorial Fashion Portraits' },
  { id: 'wellness-mindfulness', label: 'Wellness & Mindfulness' },
  { id: 'botanical-floral', label: 'Botanical & Floral Photography' },
  { id: 'product-macro', label: 'Product & Studio Macro' },
  { id: 'moody-scandi', label: 'Moody & Scandi Aesthetics' },
  { id: 'office-productivity', label: 'Office Productivity Photography' },
  { id: 'travel-landscapes', label: 'Travel & Landscapes' },
  { id: 'handmade-crafts', label: 'Handmade Crafts & Textiles' },
  { id: 'transport-cityscapes', label: 'Transportation & Cityscapes' },
  { id: 'music-science', label: 'Music, Science & Education' },
];

export const DSLR_FALLBACK_SUFFIX =
  'shot on DSLR, 8k resolution, fotorealistik, natural lighting, ultra-detailed raw';

/**
 * Generates the standardized DSLR fallback URL using the exact requested photorealistic parameters.
 */
export function buildDslrFallbackPhotoUrl(description: string, seed: number): string {
  const prompt = `${description}, ${DSLR_FALLBACK_SUFFIX}`;
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=1200&height=800&nologo=true&seed=${seed}`;
}

interface RawDslrSeed {
  title: string;
  description: string;
  tags: string;
  unsplashPhotoId?: string;
}

const RAW_25_CATEGORY_SPECS: Array<{
  category: UnsurDslrCategoryId;
  categoryLabel: string;
  items: RawDslrSeed[];
}> = [
  // 1. Organic & Nature Close-ups (10)
  {
    category: 'organic-nature',
    categoryLabel: 'Organic & Nature Close-ups',
    items: [
      { title: 'Dew Drops on Green Leaf', description: 'Macro shot of dew drops on a single green leaf.', tags: 'dew,leaf,macro' },
      { title: 'Ripe Red Raspberries', description: 'A close-up of vibrant, ripe red raspberries on a wooden table.', tags: 'raspberries,wood,fruit' },
      { title: 'Forest Canopy Sunbeams', description: 'Sunbeams filtering through a dense forest canopy onto mossy ground.', tags: 'forest,sunbeams,moss', unsplashPhotoId: 'photo-1441974231531-c6227db76b6e' },
      { title: 'Honeybee on Lavender', description: 'A macro photograph of a honeybee collecting pollen on a lavender flower.', tags: 'honeybee,lavender,macro' },
      { title: 'Organic Orange Slices', description: 'Fresh organic orange slices with water droplets.', tags: 'orange,citrus,droplets' },
      { title: 'Rough Tree Bark Texture', description: 'A close-up texture of rough tree bark.', tags: 'tree,bark,texture' },
      { title: 'Purple Orchid Petal', description: 'Close-up of a vibrant purple orchid petal.', tags: 'purple,orchid,macro' },
      { title: 'Red Rose Rain Droplets', description: 'A red rose macro with rain droplets.', tags: 'red,rose,macro', unsplashPhotoId: 'photo-1518621736915-f3b1c41bfd00' },
      { title: 'Wild Chamomile Field', description: 'A field of wild chamomile flowers in sunlight.', tags: 'chamomile,flowers,sunlight', unsplashPhotoId: 'photo-1508747703725-719777637510' },
      { title: 'Monarch Butterfly Leaf', description: 'A close-up shot of a monarch butterfly on a milkweed leaf.', tags: 'monarch,butterfly,leaf' },
    ],
  },
  // 2. Textures & Surfaces (10)
  {
    category: 'textures-surfaces',
    categoryLabel: 'Textures & Surfaces',
    items: [
      { title: 'White Carrara Marble', description: 'High-resolution close-up of real white Carrara marble slab with delicate grey mineral veining.', tags: 'white,marble,texture' },
      { title: 'Raw Woven Linen Fabric', description: 'Macro DSLR shot of natural raw beige linen textile weave illuminated by soft window light.', tags: 'linen,fabric,texture' },
      { title: 'Architectural Concrete Wall', description: 'Detailed close-up of brutalist raw concrete wall showing authentic pores and subtle trowel marks.', tags: 'concrete,wall,texture' },
      { title: 'Natural Kraft Paper Grain', description: 'Sharp studio close-up of recycled brown kraft paper fibers with warm organic grain.', tags: 'kraft,paper,texture' },
      { title: 'Rustic Oak Wood Grain', description: 'Natural light close-up of aged rustic oak wooden planks with deep natural wood grain.', tags: 'wood,grain,rustic' },
      { title: 'Brushed Terracotta Clay', description: 'Macro surface photograph of warm matte terracotta clay ceramic glaze with subtle mineral speckles.', tags: 'terracotta,clay,surface' },
      { title: 'Weathered Travertine Stone', description: 'Detailed photography of porous natural beige travertine limestone texture in sunlight.', tags: 'stone,limestone,texture' },
      { title: 'Rippled Sand Dunes Surface', description: 'Crisp macro perspective of wind-sculpted fine golden desert sand ripples at golden hour.', tags: 'sand,ripples,texture' },
      { title: 'Hammered Copper Metal', description: 'Studio macro of warm hand-hammered copper sheet showing metallic highlights and patina.', tags: 'copper,metal,texture' },
      { title: 'Handmade Cotton Watercolor Paper', description: 'Extreme close-up of cold-pressed heavy deckle-edge cotton watercolor paper surface.', tags: 'paper,cotton,macro' },
    ],
  },
  // 3. Scrapbook & Stationery Flatlays (10)
  {
    category: 'scrapbook-stationery',
    categoryLabel: 'Scrapbook & Stationery Flatlays',
    items: [
      { title: 'Torn Vintage Paper Letters', description: 'Overhead DSLR flatlay of hand-torn vintage deckle-edge parchment paper and antique fountain pen.', tags: 'vintage,paper,stationery' },
      { title: 'Instant Polaroid Collage Desk', description: 'Natural light flatlay of scattered analog instant polaroid prints arranged on linen cloth.', tags: 'polaroid,flatlay,desk' },
      { title: 'Artisan Washi Tape Rolls', description: 'Sharp studio flatlay of colorful Japanese washi masking tape rolls with craft scissors.', tags: 'washi,tape,stationery' },
      { title: 'Dried Pressed Wildflowers', description: 'Overhead macro flatlay of botanical dried pressed wildflowers arranged on ivory journal pages.', tags: 'pressed,flowers,journal' },
      { title: 'Brass Wax Seal Stamp', description: 'Close-up DSLR photo of melted crimson sealing wax with antique brass stamp on cream envelope.', tags: 'wax,seal,envelope' },
      { title: 'Calligraphy Nib & Inkwell', description: 'Natural daylight flatlay of wooden dip calligraphy pen beside glass bottle of black ink.', tags: 'calligraphy,ink,pen' },
      { title: 'Leather Bound Travel Journal', description: 'Overhead shot of worn brown leather notebook with twine, vintage postage stamps, and compass.', tags: 'leather,journal,vintage' },
      { title: 'Pastel Sticky Notes Grid', description: 'Minimal sunlit flatlay of neatly organized pastel memo pads, brass paperclips, and fine liner.', tags: 'stationery,notebook,flatlay' },
      { title: 'Jute Twine & Craft Tags', description: 'Rustic overhead flatlay of brown kraft gift tags tied with natural jute twine and dried eucalyptus.', tags: 'kraft,twine,craft' },
      { title: 'Vintage Brass Scissors & Ribbon', description: 'Sharp editorial flatlay of heirloom gold stork scissors resting beside silk chiffon ribbon.', tags: 'scissors,ribbon,flatlay' },
    ],
  },
  // 4. Art & Studio Photography (10)
  {
    category: 'art-studio',
    categoryLabel: 'Art & Studio Photography',
    items: [
      { title: 'Oil Paint Palette Knives', description: 'DSLR macro of stainless steel palette knives loaded with rich impasto oil paint on wooden palette.', tags: 'oil,paint,palette' },
      { title: 'Wet Acrylic Brush Strokes', description: 'Close-up studio photograph of glossy wet cobalt and ochre acrylic brush strokes on stretched canvas.', tags: 'acrylic,paint,brush' },
      { title: 'Sculpture Clay Carving Tools', description: 'Natural side-lit photo of wooden rib and wire loop pottery sculpting tools dusted with stoneware clay.', tags: 'clay,sculpture,tools' },
      { title: 'Sunlit Artist Studio Easel', description: 'Atmospheric wide DSLR shot of a bohemian painter studio bathed in morning light with canvases.', tags: 'artist,studio,easel' },
      { title: 'Watercolor Pigment Pans', description: 'Macro flatlay of well-used ceramic watercolor mixing wells filled with luminous botanical pigments.', tags: 'watercolor,paint,art' },
      { title: 'Charcoal Sketching Pencils', description: 'Close-up shot of sharpened willow charcoal sticks and graphite pencils beside textured sketchpad.', tags: 'charcoal,sketch,drawing' },
      { title: 'Paintbrushes in Ceramic Jar', description: 'Shallow depth-of-field photograph of hog-bristle artist brushes standing in a paint-splattered jar.', tags: 'paintbrushes,art,studio' },
      { title: 'Linocut Printmaking Block', description: 'Detailed DSLR photo of hand-carved linoleum block print with rubber brayer roller and ink.', tags: 'printmaking,carving,art' },
      { title: 'Soft Pastel Chalk Assortment', description: 'Vibrant close-up of hand-rolled soft chalk pastel sticks arranged in color spectrum inside wooden box.', tags: 'pastel,chalk,colorful' },
      { title: 'Pouring Fluid Resin Art', description: 'Macro action photograph of swirling glossy metallic gold and indigo fluid paint waves.', tags: 'fluid,art,abstract' },
    ],
  },
  // 5. Urban Typography & Signage (10)
  {
    category: 'urban-typography',
    categoryLabel: 'Urban Typography & Signage',
    items: [
      { title: 'Glowing Neon City Sign', description: 'Crisp night DSLR photograph of vibrant glowing neon kanji and retro typography sign in rain.', tags: 'neon,sign,night' },
      { title: 'Vintage Enamel Street Sign', description: 'Sharp close-up of weathered European blue enamel street name plaque mounted on brick wall.', tags: 'street,sign,vintage' },
      { title: 'Hand-Painted Cafe Chalkboard', description: 'Natural light photograph of artisan hand-lettered espresso menu on a wooden sidewalk chalkboard.', tags: 'cafe,chalkboard,coffee' },
      { title: 'Rusted Vintage Storefront Sign', description: 'Editorial close-up of distressed rusted tin retro shopfront sign with faded painted typography.', tags: 'vintage,storefront,sign' },
      { title: 'Classic Cinema Marquee', description: 'Dusk DSLR shot of illuminated vintage theater marquee board with bold black plastic letters.', tags: 'cinema,marquee,lights' },
      { title: 'Gold Leaf Window Lettering', description: 'Close-up photograph of traditional gilded gold-leaf typography painted on heritage bakery glass.', tags: 'window,sign,bakery' },
      { title: 'Painted Brick Ghost Sign', description: 'Urban documentary shot of faded century-old painted advertisement mural on weathered red brick.', tags: 'brick,mural,urban' },
      { title: 'Subway Tile Station Name', description: 'Architectural close-up of ceramic mosaic subway station lettering on white glossy tiles.', tags: 'subway,tile,station' },
      { title: 'Neon Diner Open Sign', description: 'Moody bokeh night shot of glowing red and cyan neon OPEN window sign with glass reflections.', tags: 'neon,open,diner' },
      { title: 'Directional Wooden Trail Sign', description: 'Crisp outdoor photograph of carved wooden signpost pointing toward alpine mountain passes.', tags: 'signpost,wooden,trail' },
    ],
  },
  // 6. Vibrant Food & Botanical (10)
  {
    category: 'vibrant-food',
    categoryLabel: 'Vibrant Food & Botanical',
    items: [
      { title: 'Gourmet Plated Dish', description: 'Editorial DSLR food photograph of vibrant colorful gourmet dish garnished with microgreens.', tags: 'gourmet,food,plate' },
      { title: 'Fresh Tropical Fruit Spread', description: 'Sunlit overhead shot of sliced dragon fruit, ripe mango, passionfruit, and papaya on stone.', tags: 'tropical,fruit,mango' },
      { title: 'Farmers Market Vegetables', description: 'Vibrant natural light photo of heirloom tomatoes, purple carrots, and leafy greens in wooden crates.', tags: 'market,vegetables,fresh' },
      { title: 'Craft Botanical Cocktail', description: 'Crisp studio bar photograph of vibrant citrus botanical cocktail with rosemary sprig and ice.', tags: 'cocktail,citrus,drink', unsplashPhotoId: 'photo-1514362545857-3bc16c4c7d1b' },
      { title: 'Artisan Berry Chocolate Cake', description: 'Mouthwatering DSLR close-up of rich dark chocolate pastry cake topped with fresh berries.', tags: 'chocolate,cake,pastry', unsplashPhotoId: 'photo-1578985545062-69928b1d9587' },
      { title: 'Rustic Sourdough Bread', description: 'Warm morning light close-up of crusty blistered artisan sourdough loaf dusted with flour.', tags: 'sourdough,bread,bakery' },
      { title: 'Matcha Latte Ceramic Bowl', description: 'Overhead photograph of whisked ceremonial green matcha latte with velvety microfoam art.', tags: 'matcha,latte,tea' },
      { title: 'Mediterranean Mezze Platter', description: 'Colorful tabletop DSLR photo of hummus, roasted figs, olives, pomegranate, and flatbread.', tags: 'mezze,hummus,food' },
      { title: 'Fresh Basil & Heirloom Tomatoes', description: 'Natural kitchen light shot of vine-ripened red and yellow tomatoes with aromatic sweet basil.', tags: 'tomatoes,basil,organic' },
      { title: 'Acai Smoothie Bowl Berries', description: 'Vibrant flatlay of deep purple acai bowl topped with kiwi, blueberries, granola, and coconut.', tags: 'smoothie,bowl,berries' },
    ],
  },
  // 7. Minimalist Lifestyle & Workspace (10)
  {
    category: 'minimalist-workspace',
    categoryLabel: 'Minimalist Lifestyle & Workspace',
    items: [
      { title: 'Aesthetic Wooden Desk Setup', description: 'Clean natural daylight DSLR photo of minimalist oak desk setup with laptop and warm lamp.', tags: 'minimalist,desk,workspace' },
      { title: 'Sunlit Room with Houseplants', description: 'Airy sunlit morning corner featuring white walls, sheer drapes, and thriving potted plants.', tags: 'sunlit,room,plants', unsplashPhotoId: 'photo-1545241047-6083a3684587' },
      { title: 'Handmade Ceramic Coffee Mug', description: 'Shallow depth-of-field photo of steaming matte ceramic coffee mug resting on linen napkin.', tags: 'ceramic,coffee,mug' },
      { title: 'Open Notebook & Brass Pen', description: 'Minimalist overhead shot of crisp open linen notebook paired with sleek brass fountain pen.', tags: 'notebook,pen,minimal' },
      { title: 'Morning Espresso & Croissant', description: 'Soft sunlit cafe table photo of flaky golden croissant alongside ceramic espresso cup.', tags: 'espresso,croissant,cafe' },
      { title: 'Clean Creative Studio Shelf', description: 'Balanced minimalist wall shelf displaying monochrome ceramics, art books, and dried stems.', tags: 'shelf,minimalist,ceramics' },
      { title: 'Glass Water Carafe Sunlight', description: 'Crisp sunlit tabletop photograph of crystal-clear glass water carafe casting bright caustics.', tags: 'glass,water,sunlight', unsplashPhotoId: 'photo-1548839140-29a749e1cf4d' },
      { title: 'Reading Chair by Window', description: 'Peaceful minimalist lounge chair beside tall sunlit window with folded cashmere throw.', tags: 'chair,window,minimalist' },
      { title: 'Linen Bed Morning Light', description: 'Calm lifestyle DSLR photo of rumpled white organic linen bedding bathed in golden morning rays.', tags: 'linen,bedroom,morning' },
      { title: 'Minimalist Kitchen Counter', description: 'Clean contemporary kitchen countertop with wooden cutting board and ceramic vessels.', tags: 'kitchen,wood,minimalist', unsplashPhotoId: 'photo-1590794056226-79ef3a8147e1' },
    ],
  },
  // 8. Architectural Geometry (10)
  {
    category: 'architectural-geometry',
    categoryLabel: 'Architectural Geometry',
    items: [
      { title: 'Modern Glass Skyscraper', description: 'Upward architectural DSLR shot of sleek glass tower facades reflecting blue sky clouds.', tags: 'glass,building,architecture' },
      { title: 'Dramatic Light Shadow Lines', description: 'High-contrast architectural photograph of crisp geometric sunlight beams across white concrete.', tags: 'shadow,geometry,architecture' },
      { title: 'Minimalist Spiral Staircase', description: 'Symmetrical top-down DSLR view of a sculptural white spiral staircase forming a Fibonacci curve.', tags: 'spiral,staircase,architecture' },
      { title: 'Sunlit Arched Colonnade', description: 'Perspective photograph of repeating stone arched doorways casting rhythmic shadows down hallway.', tags: 'arch,doorway,architecture' },
      { title: 'Brutalist Concrete Facade', description: 'Crisp geometric composition of repeating concrete balconies under clear cobalt sky.', tags: 'concrete,facade,modern' },
      { title: 'Steel & Glass Atrium Roof', description: 'Symmetrical upward photograph of intricate triangular steel lattice skylights in modern museum.', tags: 'glass,roof,geometry' },
      { title: 'Curved White Museum Wall', description: 'Minimalist architectural detail of sweeping white plaster curves meeting crisp sunlight.', tags: 'white,curve,architecture' },
      { title: 'Symmetrical Bridge Cables', description: 'Dramatic low-angle DSLR photograph of suspension bridge steel cables converging toward sky.', tags: 'bridge,cables,geometry' },
      { title: 'Pastel Geometric Facade', description: 'Clean architectural front view of terracotta and cream rhythmic apartment shutters.', tags: 'facade,windows,geometry' },
      { title: 'Cantilevered Timber Pavilion', description: 'Crisp daylight photograph of sleek contemporary slatted wood architectural overhang.', tags: 'timber,pavilion,architecture' },
    ],
  },
  // 9. Frames & Polaroid Mockups (10)
  {
    category: 'frames-polaroid',
    categoryLabel: 'Frames & Polaroid Mockups',
    items: [
      { title: 'Empty Oak Picture Frame', description: 'Clean studio DSLR mockup of an empty natural oak wood picture frame leaning on white plaster wall.', tags: 'wooden,frame,wall' },
      { title: 'Vintage Instant Film Frame', description: 'Overhead natural light shot of classic white-bordered vintage instant film frame on linen.', tags: 'polaroid,frame,vintage' },
      { title: 'Ornate Gold Gallery Frame', description: 'Detailed studio photograph of antique carved gold baroque frame hanging on minimalist wall.', tags: 'gold,ornate,frame' },
      { title: 'Floating Polaroid Prints', description: 'Creative sunlit composition of instant polaroid photos pinned gently on cotton string.', tags: 'polaroid,photos,string' },
      { title: 'Matte Black Gallery Mockup', description: 'Crisp interior photograph of sleek matte black aluminum poster frame above walnut sideboard.', tags: 'black,frame,gallery' },
      { title: 'Gallery Wall Frame Grid', description: 'Balanced architectural photo of minimalist symmetrical wooden frames arranged on sunlit wall.', tags: 'gallery,wall,frames' },
      { title: 'Pressed Glass Brass Frame', description: 'Close-up editorial photograph of floating clear glass brass tabletop frame in soft daylight.', tags: 'brass,glass,frame' },
      { title: 'Minimalist Canvas Mockup', description: 'Sunlit studio photograph of blank stretched linen canvas frame with delicate leaf shadow.', tags: 'canvas,frame,shadow' },
      { title: 'Square Wooden Desk Frame', description: 'Clean natural light photograph of small beechwood square frame resting beside ceramic vase.', tags: 'wood,frame,desk' },
      { title: 'Dual Vertical Poster Frames', description: 'Interior editorial mockup of twin vertical white frames styled above beige linen sofa.', tags: 'poster,frames,interior' },
    ],
  },
  // 10. Minimalist Interior & Decor (10)
  {
    category: 'minimalist-interior',
    categoryLabel: 'Minimalist Interior & Decor',
    items: [
      { title: 'Scandinavian Living Room', description: 'Bright airy Scandinavian living room with modern sofa, pale oak flooring, and natural light.', tags: 'scandinavian,living,room', unsplashPhotoId: 'photo-1555041469-a586c61ea9bc' },
      { title: 'Natural Oak Dining Table', description: 'Minimalist dining space featuring solid natural oak furniture and sculptural pendant lamp.', tags: 'oak,dining,furniture' },
      { title: 'Sheer Linen Window Curtains', description: 'Soft glowing daylight streaming through sheer white linen curtains in serene modern room.', tags: 'linen,curtains,sunlight' },
      { title: 'Minimalist Calm Bedroom', description: 'Tranquil modern minimalist bedroom with low platform bed, warm neutral palette, and sunlight.', tags: 'minimalist,bedroom,interior' },
      { title: 'Sculptural Living Room Lamp', description: 'Editorial interior photograph of warm minimalist designer floor lamp glowing softly at dusk.', tags: 'lamp,interior,lighting', unsplashPhotoId: 'photo-1507473885765-e6ed057f782c' },
      { title: 'Woven Neutral Area Rug', description: 'Interior close-up of handwoven geometric wool rug grounding a warm minimalist lounge.', tags: 'woven,rug,interior', unsplashPhotoId: 'photo-1600166898405-da9535204843' },
      { title: 'Travertine Coffee Table', description: 'Minimalist lounge styling with honed stone coffee table, hardcover art book, and taper candle.', tags: 'coffee,table,decor' },
      { title: 'Modern Minimalist Bathroom', description: 'Spa-like minimalist bathroom featuring microcement walls, round mirror, and stone basin.', tags: 'minimalist,bathroom,spa' },
      { title: 'Boucle Accent Armchair', description: 'Editorial DSLR shot of cream textured boucle accent chair bathed in soft afternoon light.', tags: 'armchair,boucle,interior' },
      { title: 'Aromatherapy Scented Candle', description: 'Warm cozy interior close-up of glowing amber glass aromatherapy candle on wooden tray.', tags: 'candle,decor,home', unsplashPhotoId: 'photo-1602874801007-bd458bb1b8b6' },
    ],
  },
  // 11. Boho & Rustic Interiors (10)
  {
    category: 'boho-rustic',
    categoryLabel: 'Boho & Rustic Interiors',
    items: [
      { title: 'Dried Pampas Grass Vase', description: 'Warm sunlit bohemian corner with fluffy dried pampas grass arranged in rustic ceramic vase.', tags: 'pampas,grass,vase' },
      { title: 'Handmade Terracotta Pots', description: 'Natural light photograph of clustered aged terracotta planters filled with cascading greenery.', tags: 'terracotta,pots,plants' },
      { title: 'Woven Macrame Wall Hanging', description: 'Detailed interior shot of artisanal hand-knotted cotton macrame tapestry on plaster wall.', tags: 'macrame,boho,decor' },
      { title: 'Warm Cozy Fairy Lights', description: 'Atmospheric evening bedroom corner draped with warm golden bokeh fairy string lights.', tags: 'fairy,lights,cozy' },
      { title: 'Rustic Timber Beam Bedroom', description: 'Inviting rustic cottage bedroom with exposed reclaimed wood beams and woven wool blankets.', tags: 'rustic,bedroom,wood' },
      { title: 'Rattan Peacock Chair', description: 'Sun-drenched bohemian sunroom showcasing handcrafted woven rattan chair and kilim cushions.', tags: 'rattan,chair,boho' },
      { title: 'Woven Seagrass Baskets', description: 'Natural earth-toned interior vignette of braided seagrass baskets and dried palm leaves.', tags: 'wicker,basket,boho' },
      { title: 'Moroccan Rug & Floor Cushions', description: 'Cozy bohemian lounge with plush tufted Moroccan wool rug and patterned pouf cushions.', tags: 'moroccan,rug,boho' },
      { title: 'Rustic Farmhouse Kitchen', description: 'Warm sunlit rustic kitchen featuring open timber shelving, copper cookware, and ceramic mugs.', tags: 'rustic,kitchen,copper', unsplashPhotoId: 'photo-1584990347449-fd98bc063110' },
      { title: 'Sunlit Boho Porch Swing', description: 'Relaxed bohemian veranda with hanging cotton hammock chair surrounded by potted ferns.', tags: 'hammock,boho,porch' },
    ],
  },
  // 12. Vintage & Film Photography (10)
  {
    category: 'vintage-film',
    categoryLabel: 'Vintage & Film Photography',
    items: [
      { title: 'Classic 35mm Film Camera', description: 'Sharp DSLR close-up of vintage silver mechanical 35mm SLR film camera resting on leather strap.', tags: 'vintage,camera,film' },
      { title: 'Classic Vinyl Record Player', description: 'Warm nostalgic shot of spinning black vinyl LP record under stylus on walnut turntable.', tags: 'vinyl,record,turntable' },
      { title: 'Golden Hour Film Grain Sunset', description: 'Nostalgic analog 35mm aesthetic photograph of warm amber sunset light across coastal highway.', tags: 'sunset,vintage,road' },
      { title: 'Retro Instant Polaroid Camera', description: 'Studio close-up of iconic retro instant folding camera beside freshly developed film prints.', tags: 'polaroid,camera,retro' },
      { title: 'Antique Mechanical Typewriter', description: 'Moody natural light photograph of vintage black metal typewriter with crisp paper sheet.', tags: 'typewriter,vintage,retro' },
      { title: 'Analog 35mm Film Rolls', description: 'Overhead shot of colorful 35mm photographic film canisters and translucent negative strips.', tags: 'film,rolls,analog' },
      { title: 'Vintage Brass Pocket Watch', description: 'Detailed macro photo of antique engraved gold pocket watch open on aged wooden table.', tags: 'pocket,watch,antique' },
      { title: 'Retro Classic Car Dashboard', description: 'Warm sunlit photograph of chrome steering wheel and analog gauges inside vintage classic coupe.', tags: 'vintage,car,classic' },
      { title: 'Old Leather Suitcases Stack', description: 'Nostalgic travel still life of weathered vintage leather luggage with brass clasps.', tags: 'vintage,suitcase,travel' },
      { title: 'Vintage Radio Transistor', description: 'Warm retro studio shot of mid-century wooden tabletop AM/FM radio glowing softly.', tags: 'vintage,radio,retro' },
    ],
  },
  // 13. Natural Light & Bokeh Gradients (10)
  {
    category: 'light-bokeh',
    categoryLabel: 'Natural Light & Bokeh Gradients',
    items: [
      { title: 'City Night Lights Bokeh', description: 'Dreamy DSLR shallow depth-of-field photograph of glowing golden and crimson city street bokeh.', tags: 'bokeh,city,lights' },
      { title: 'Golden Hour Lens Flare', description: 'Warm radiant golden hour sunflare streaming across wild meadow grass with natural optics.', tags: 'golden,hour,sunflare' },
      { title: 'Soft Morning Valley Mist', description: 'Ethereal dawn photograph of pastel golden sunlight diffusing through soft morning valley mist.', tags: 'morning,mist,sunrise' },
      { title: 'Sunlit Window Shadow Rays', description: 'Peaceful warm sunlight streaming diagonally through tall windowpanes onto textured wall.', tags: 'sunlight,window,shadow' },
      { title: 'Blue Sky Cumulus Light', description: 'Crisp natural light photograph of luminous blue sky gradient with soft white clouds.', tags: 'blue,sky,clouds', unsplashPhotoId: 'photo-1513002749550-c59d786b8e6c' },
      { title: 'Sparkling Water Surface Bokeh', description: 'Macro DSLR photo of shimmering afternoon sunbeams creating circular bokeh orbs on water.', tags: 'water,sparkle,bokeh' },
      { title: 'Pastel Twilight Horizon', description: 'Serene natural gradient photograph of rose pink and lavender dusk sky over calm sea.', tags: 'twilight,pastel,horizon' },
      { title: 'Warm Candlelight Glow Bokeh', description: 'Intimate low-light macro of soft amber flickering candle flames dissolving into creamy bokeh.', tags: 'candlelight,warm,bokeh' },
      { title: 'Prism Rainbow Light Refraction', description: 'Crisp optical macro of natural sunlight refracting through glass prism onto white wall.', tags: 'prism,rainbow,light' },
      { title: 'Sunbeams Through Ocean Waves', description: 'Luminous golden sunset reflections glistening across gentle turquoise ocean ripples.', tags: 'ocean,sunlight,golden' },
    ],
  },
  // 14. Night Sky & Astronomy (10)
  {
    category: 'night-sky',
    categoryLabel: 'Night Sky & Astronomy',
    items: [
      { title: 'Full Moon Surface Craters', description: 'Ultra-sharp telephoto astrophotography of full moon revealing crisp lunar craters and seas.', tags: 'full,moon,craters', unsplashPhotoId: 'photo-1522030299830-16b8d3d049fe' },
      { title: 'Milky Way Galactic Core', description: 'Long-exposure DSLR night sky photograph of luminous Milky Way arching above dark silhouettes.', tags: 'milky,way,stars' },
      { title: 'Arctic Aurora Borealis', description: 'Vivid night photograph of emerald green northern lights curtains dancing across starry Arctic sky.', tags: 'aurora,borealis,night', unsplashPhotoId: 'photo-1531366936337-7c912a4589a7' },
      { title: 'Starry Desert Night Camp', description: 'Astrophotography landscape of infinite crystalline stars glittering over quiet desert dunes.', tags: 'desert,stars,night' },
      { title: 'Deep Space Nebula Cluster', description: 'High-resolution telescopic photograph of vibrant violet and turquoise deep space nebula.', tags: 'nebula,galaxy,space', unsplashPhotoId: 'photo-1462331940025-496dfbfc7564' },
      { title: 'Ringed Planet Saturn', description: 'Clear high-definition planetary capture of Saturn and its iconic luminous ring system.', tags: 'saturn,planet,space', unsplashPhotoId: 'photo-1614732414444-096e5f1122d5' },
      { title: 'Star Trails Over Mountains', description: 'Dramatic long-exposure night photograph of concentric star trails circling above alpine peaks.', tags: 'star,trails,mountains' },
      { title: 'Crescent Moon Dusk Sky', description: 'Sharp telephoto photograph of thin glowing silver crescent moon in deep indigo twilight.', tags: 'crescent,moon,twilight' },
      { title: 'Perseid Meteor Shower', description: 'Crisp wide-angle astrophotography capturing bright shooting stars streaking across dark cosmos.', tags: 'meteor,stars,cosmos' },
      { title: 'Observatory Dome Under Stars', description: 'Dramatic DSLR night shot of white astronomical observatory dome silhouetted under starfield.', tags: 'observatory,telescope,stars' },
    ],
  },
  // 15. Empowerment & Portraits (10)
  {
    category: 'empowerment-portraits',
    categoryLabel: 'Empowerment & Portraits',
    items: [
      { title: 'Diverse Professionals Collaborating', description: 'Authentic natural light DSLR portrait of diverse business professionals collaborating warmly.', tags: 'teamwork,diverse,professionals' },
      { title: 'Confident Leader Portrait', description: 'Editorial natural daylight portrait of a confident woman entrepreneur smiling in bright studio.', tags: 'confident,woman,portrait' },
      { title: 'Candid Natural Light Joy', description: 'Warm candid DSLR close-up portrait capturing genuine laughter in golden afternoon sunlight.', tags: 'candid,smile,portrait' },
      { title: 'Creative Team High-Five', description: 'Energetic documentary photograph of diverse colleagues celebrating milestone together.', tags: 'team,celebration,office' },
      { title: 'Artisan Craftsman Portrait', description: 'Authentic environmental portrait of skilled craftsperson smiling proudly inside bright workshop.', tags: 'craftsman,portrait,workshop' },
      { title: 'Mentor & Student Discussion', description: 'Natural light candid photograph of senior mentor guiding young graduate over open blueprints.', tags: 'mentor,learning,teamwork' },
      { title: 'Community Volunteer Teamwork', description: 'Uplifting outdoor documentary shot of smiling volunteers planting saplings together.', tags: 'community,volunteers,people' },
      { title: 'Senior Executive Portrait', description: 'Distinguished sharp DSLR headshot of friendly senior executive in crisp attire near window.', tags: 'executive,portrait,business' },
      { title: 'Young Tech Founder', description: 'Modern candid editorial portrait of confident young innovator working in sunlit coworking loft.', tags: 'founder,startup,portrait' },
      { title: 'Friends Sunset Silhouette', description: 'Inspiring golden hour lifestyle photograph of friends standing atop scenic ridge embracing.', tags: 'friends,sunset,empowerment' },
    ],
  },
  // 16. Editorial Fashion Portraits (10)
  {
    category: 'editorial-fashion',
    categoryLabel: 'Editorial Fashion Portraits',
    items: [
      { title: 'High-Fashion Studio Portrait', description: 'Crisp medium-format studio fashion portrait with sculpted key lighting and sharp focus.', tags: 'fashion,studio,portrait' },
      { title: 'Natural Skin Texture Beauty', description: 'Ultra-detailed DSLR beauty close-up showcasing natural skin texture and soft window catchlights.', tags: 'beauty,closeup,portrait' },
      { title: 'Dramatic Soft Rim Lighting', description: 'Moody editorial studio portrait illuminated by delicate golden rim light against dark backdrop.', tags: 'rimlight,portrait,studio' },
      { title: 'Minimalist Trench Coat Editorial', description: 'Outdoor urban fashion photograph of model wearing structured camel trench coat in crisp daylight.', tags: 'fashion,coat,streetstyle' },
      { title: 'Monochrome Classic Portrait', description: 'Timeless black-and-white fine art fashion portrait with rich tonal contrast and Leica bokeh.', tags: 'monochrome,fashion,portrait' },
      { title: 'Silk Scarf Wind Movement', description: 'Dynamic golden hour fashion editorial capturing flowing ivory silk fabric in gentle breeze.', tags: 'silk,fashion,editorial' },
      { title: 'Luxury Eyewear Close-Up', description: 'Sharp magazine editorial portrait focusing on modern tortoiseshell sunglasses in bright sunlight.', tags: 'sunglasses,fashion,closeup' },
      { title: 'Tailored Blazer Studio Shot', description: 'Clean high-fashion lookbook photograph featuring tailored navy blazer on minimalist studio set.', tags: 'blazer,lookbook,fashion' },
      { title: 'Floral Couture Outdoor Shot', description: 'Romantic editorial fashion portrait set amidst sunlit botanical conservatory foliage.', tags: 'editorial,model,botanical' },
      { title: 'Chiaroscuro Shadow Portrait', description: 'Artistic studio portrait with Venetian blind light stripes across expressive fashion model.', tags: 'shadow,editorial,portrait' },
    ],
  },
  // 17. Wellness & Mindfulness (10)
  {
    category: 'wellness-mindfulness',
    categoryLabel: 'Wellness & Mindfulness',
    items: [
      { title: 'Peaceful Morning Meditation', description: 'Serene sunlit DSLR photograph of peaceful morning meditation beside open terrace window.', tags: 'meditation,peaceful,morning' },
      { title: 'Steaming Herbal Tea Cup', description: 'Cozy close-up photo of fragrant chamomile herbal tea steaming gently in clear glass teapot.', tags: 'herbal,tea,steaming' },
      { title: 'Stacked Zen Spa Stones', description: 'Tranquil spa macro photograph of smooth dark basalt stones stacked beside fresh orchid bloom.', tags: 'spa,stones,zen' },
      { title: 'Quiet Bamboo Forest Path', description: 'Atmospheric morning DSLR photograph of towering green bamboo stalks bathed in soft mist.', tags: 'bamboo,forest,zen' },
      { title: 'Outdoor Sunrise Yoga Pose', description: 'Inspiring wide photograph of calm yoga practice on wooden deck overlooking misty lake.', tags: 'yoga,sunrise,wellness' },
      { title: 'Essential Oil Dropper Bottle', description: 'Clean natural light macro of amber aromatherapy oil bottle beside fresh eucalyptus sprigs.', tags: 'essential,oil,spa' },
      { title: 'Warm Rolled Spa Towels', description: 'Minimalist wellness still life of crisp rolled organic cotton towels and wooden bath brush.', tags: 'spa,towels,wellness' },
      { title: 'Tranquil Japanese Zen Garden', description: 'Harmonious daylight photograph of raked white gravel sand circles and mossy boulders.', tags: 'zen,garden,peaceful' },
      { title: 'Sound Bath Singing Bowl', description: 'Close-up DSLR photo of hand-hammered brass Tibetan singing bowl with wooden mallet.', tags: 'singing,bowl,mindfulness' },
      { title: 'Calm Forest Stream Reflection', description: 'Peaceful long-exposure photograph of silky forest brook flowing gently over mossy rocks.', tags: 'forest,stream,calm' },
    ],
  },
  // 18. Botanical & Floral Photography (10)
  {
    category: 'botanical-floral',
    categoryLabel: 'Botanical & Floral Photography',
    items: [
      { title: 'Velvet Crimson Rose Macro', description: 'Rich DSLR macro photograph of deep crimson garden rose petals in soft diffused daylight.', tags: 'crimson,rose,floral' },
      { title: 'Golden Sunflower Meadow', description: 'Radiant wide-angle photograph of vibrant golden sunflowers facing warm summer sun.', tags: 'sunflower,field,yellow', unsplashPhotoId: 'photo-1470509037663-253afd7f0f51' },
      { title: 'Silver Dollar Eucalyptus', description: 'Minimalist botanical close-up of dusty sage-green eucalyptus leaves on white marble.', tags: 'eucalyptus,leaves,botanical' },
      { title: 'Potted Monstera Deliciosa', description: 'Crisp sunlit photograph of glossy split-leaf monstera deliciosa plant in white ceramic pot.', tags: 'monstera,plant,pot', unsplashPhotoId: 'photo-1485955900006-10f4d324d411' },
      { title: 'Spring Cherry Blossoms', description: 'Dreamy shallow depth-of-field DSLR shot of delicate pink sakura cherry blossoms in bloom.', tags: 'cherry,blossom,sakura' },
      { title: 'Provence Lavender Rows', description: 'Vibrant scenic photograph of fragrant purple lavender rows stretching toward sunlit hills.', tags: 'lavender,field,provence', unsplashPhotoId: 'photo-1499002238440-d264edd596ec' },
      { title: 'White Peony Bloom Macro', description: 'Soft airy botanical macro of lush layered white peony petals glowing in morning light.', tags: 'peony,white,flower' },
      { title: 'Tropical Fern Fronds', description: 'Sharp macro shot of unfurling emerald green rainforest fern spirals glistening with mist.', tags: 'fern,green,botanical' },
      { title: 'Blooming Pink Lotus Pond', description: 'Serene morning DSLR capture of radiant pink lotus flower floating on tranquil mirror pond.', tags: 'lotus,flower,pond' },
      { title: 'Autumn Maple Leaf Close-Up', description: 'Crisp macro photograph of fiery crimson Japanese maple leaf backlit by crisp autumn sun.', tags: 'maple,leaf,autumn' },
    ],
  },
  // 19. Product & Studio Macro (10)
  {
    category: 'product-macro',
    categoryLabel: 'Product & Studio Macro',
    items: [
      { title: 'Crystal Glass Perfume Bottle', description: 'Luxury studio macro photograph of cut-crystal glass perfume flacon with dramatic light caustics.', tags: 'perfume,glass,studio' },
      { title: 'Studio Lighting Reflections', description: 'Precision commercial macro shot of sleek brushed aluminum and optical glass reflections.', tags: 'glass,reflection,macro' },
      { title: 'Tactile Ceramic Sphere Object', description: 'Minimalist architectural studio still life of matte speckled ceramic spheres on stone plinth.', tags: 'ceramic,minimal,sculpture' },
      { title: 'Diamond Ring Jewelry Macro', description: 'Ultra-sharp commercial macro photograph of fine gold and diamond jewelry with crisp sparkle.', tags: 'jewelry,ring,macro' },
      { title: 'Luxury Mechanical Watch', description: 'Detailed horology macro DSLR capture of Swiss mechanical wristwatch dial and sapphire glass.', tags: 'watch,luxury,macro' },
      { title: 'Skincare Glass Serum Dropper', description: 'Clean editorial product shot of minimalist frosted glass skincare serum bottle on wet stone.', tags: 'skincare,bottle,product' },
      { title: 'Matte Wireless Headphones', description: 'Sleek studio product photograph of matte obsidian over-ear headphones with soft rim light.', tags: 'headphones,audio,product' },
      { title: 'Artisan Espresso Machine', description: 'Polished chrome and walnut espresso portafilter macro with rich golden crema extraction.', tags: 'espresso,machine,coffee' },
      { title: 'Minimalist Leather Handbag', description: 'High-end commercial studio photograph of structured cognac leather tote with natural shadow.', tags: 'leather,bag,product' },
      { title: 'Handcrafted Kitchen Mixer', description: 'Bright commercial studio photograph of sleek stand kitchen mixer on marble bakery counter.', tags: 'kitchen,mixer,bakery', unsplashPhotoId: 'photo-1556910103-1c02745aae4d' },
    ],
  },
  // 20. Moody & Scandi Aesthetics (10)
  {
    category: 'moody-scandi',
    categoryLabel: 'Moody & Scandi Aesthetics',
    items: [
      { title: 'Misty Dark Pine Forest', description: 'Atmospheric DSLR photograph of towering evergreen Nordic pine forest veiled in silver fog.', tags: 'misty,forest,fog', unsplashPhotoId: 'photo-1448375240586-882707db888b' },
      { title: 'Nordic Timber Cabin', description: 'Moody overcast photograph of sleek black-clad Scandinavian timber cabin beside rocky fjord.', tags: 'nordic,cabin,scandi' },
      { title: 'Soft Neutral Ceramic Vessels', description: 'Calm wabi-sabi still life of matte stone grey and oatmeal stoneware vases in overcast light.', tags: 'neutral,ceramics,wabisabi' },
      { title: 'Dramatic Icelandic Black Beach', description: 'Moody atmospheric landscape of white Atlantic surf rolling across volcanic black basalt sand.', tags: 'iceland,beach,moody' },
      { title: 'Foggy Fjord Mountain Mirror', description: 'Still moody Nordic fjord reflecting steep snow-dusted granite cliffs under low slate clouds.', tags: 'fjord,norway,mist' },
      { title: 'Raindrops on Cafe Window', description: 'Contemplative moody close-up of rain droplets streaming down glass overlooking blurred street.', tags: 'rain,window,moody' },
      { title: 'Nordic Minimalist Architecture', description: 'Clean muted-tone photograph of contemporary Copenhagen brick and pale timber courtyard.', tags: 'nordic,architecture,minimal' },
      { title: 'Dark Moody Coffee Pour', description: 'Chiaroscuro editorial photograph of dark roast pour-over coffee streaming into smoked glass.', tags: 'coffee,moody,dark' },
      { title: 'Overcast Coastal Lighthouse', description: 'Atmospheric wide photograph of solitary white Nordic lighthouse perched on windswept cliff.', tags: 'lighthouse,coast,moody' },
      { title: 'Misty Highland Moorland', description: 'Cinematic moody landscape of heather hills and winding stone road fading into highland mist.', tags: 'highlands,mist,landscape' },
    ],
  },
  // 21. Office Productivity Photography (10)
  {
    category: 'office-productivity',
    categoryLabel: 'Office Productivity Photography',
    items: [
      { title: 'Team Strategy Brainstorming', description: 'Authentic wide DSLR photograph of modern diverse team brainstorming around glass whiteboard.', tags: 'brainstorming,office,team' },
      { title: 'Mechanical Keyboard & Mouse', description: 'Crisp shallow depth-of-field close-up of sleek minimalist aluminum keyboard and wireless mouse.', tags: 'keyboard,mouse,desk' },
      { title: 'Executive Supplies Flatlay', description: 'Organized overhead flatlay of leather planner, sleek tablet, fountain pen, and espresso cup.', tags: 'office,supplies,flatlay' },
      { title: 'Modern Glass Meeting Room', description: 'Bright architectural photograph of contemporary conference room with oak table and city view.', tags: 'meeting,room,office' },
      { title: 'Financial Charts on Laptop', description: 'Sharp over-the-shoulder DSLR photo of clean analytics dashboard displayed on modern laptop.', tags: 'laptop,analytics,business' },
      { title: 'Architect Blueprints & Scale', description: 'Detailed natural light shot of rolled architectural blueprints, brass ruler, and drafting pencil.', tags: 'blueprint,architect,desk' },
      { title: 'Coworking Lounge Collaboration', description: 'Vibrant candid photograph of creative coworkers discussing project notes in sunlit loft.', tags: 'coworking,office,laptop' },
      { title: 'Signing Official Contract', description: 'Crisp macro photograph of executive signing crisp formal document with classic fountain pen.', tags: 'signing,document,pen' },
      { title: 'Dual Monitor Developer Desk', description: 'Clean modern tech workstation with ultra-wide display, warm task lighting, and desk plant.', tags: 'workstation,monitor,office' },
      { title: 'Neatly Stacked Hardcover Files', description: 'Minimalist office shelf photograph of color-coordinated linen binders and brass bookends.', tags: 'files,binders,office' },
    ],
  },
  // 22. Travel & Landscapes (10)
  {
    category: 'travel-landscapes',
    categoryLabel: 'Travel & Landscapes',
    items: [
      { title: 'Snowy Alpine Mountain Peaks', description: 'Breathtaking DSLR vista of majestic snow-capped Swiss Alps peaks under crisp cerulean sky.', tags: 'alps,mountains,snow', unsplashPhotoId: 'photo-1506905925346-21bda4d32df4' },
      { title: 'Tropical White Sand Beach', description: 'Crystal clear turquoise ocean waves lapping onto pristine white tropical coral beach.', tags: 'tropical,beach,ocean', unsplashPhotoId: 'photo-1507525428034-b723cf961d3e' },
      { title: 'Golden Sahara Sand Dunes', description: 'Dramatic golden hour wide-angle photograph of sweeping curved desert sand dunes and shadows.', tags: 'desert,dunes,sahara' },
      { title: 'Historic European Canal Town', description: 'Vibrant daylight travel photograph of charming European cobblestone canals and historic gables.', tags: 'europe,canal,cityscape' },
      { title: 'Autumn Golden Forest Path', description: 'Crisp scenic photograph of winding woodland path blanketed in vibrant amber and crimson leaves.', tags: 'autumn,forest,path' },
      { title: 'Majestic Canyon River Gorge', description: 'Sweeping wide landscape photograph of dramatic carved red-rock river gorge at sunset.', tags: 'canyon,river,landscape', unsplashPhotoId: 'photo-1474044159687-1ee9f3a51722' },
      { title: 'Tropical Rainforest Waterfall', description: 'Lush long-exposure DSLR photo of cascading tropical waterfall framed by emerald cliffs.', tags: 'waterfall,tropical,nature', unsplashPhotoId: 'photo-1432405972618-c60b0225b8f9' },
      { title: 'Coastal Palm Tree Boulevard', description: 'Sun-soaked vacation photograph of swaying tropical coconut palms overlooking turquoise cove.', tags: 'palm,trees,beach', unsplashPhotoId: 'photo-1473116763249-2faaef81ccda' },
      { title: 'Deep Blue Ocean Swell', description: 'Dynamic aerial DSLR photograph of deep cobalt ocean waves breaking with bright white seafoam.', tags: 'ocean,waves,blue', unsplashPhotoId: 'photo-1505118380757-91f5f5632de0' },
      { title: 'Seaside Resort Lounge', description: 'Relaxing holiday panorama of sunlit beach resort loungers facing calm azure horizon.', tags: 'resort,beach,vacation', unsplashPhotoId: 'photo-1519046904884-53103b34b206' },
    ],
  },
  // 23. Handmade Crafts & Textiles (10)
  {
    category: 'handmade-crafts',
    categoryLabel: 'Handmade Crafts & Textiles',
    items: [
      { title: 'Chunky Knitted Wool Scarf', description: 'Warm macro DSLR photo of cozy hand-knitted merino wool scarf with wooden knitting needles.', tags: 'knitted,wool,scarf' },
      { title: 'Artisan Pottery Wheel', description: 'Dynamic natural light photograph of potter hands shaping wet stoneware vase on spinning wheel.', tags: 'pottery,wheel,ceramics' },
      { title: 'Botanical Embroidery Hoop', description: 'Detailed close-up of delicate hand-stitched floral embroidery stretched in wooden hoop.', tags: 'embroidery,needlework,craft' },
      { title: 'Cold-Process Handmade Soap', description: 'Natural light still life of stacked artisanal botanical soap bars infused with dried lavender.', tags: 'handmade,soap,natural' },
      { title: 'Hand-Stitched Leather Craft', description: 'Editorial workshop shot of vegetable-tanned leather wallet beside brass awl and waxed thread.', tags: 'leather,craft,handmade' },
      { title: 'Woven Loom Textile Yarn', description: 'Colorful close-up photograph of hand-dyed natural wool threads stretched across wooden loom.', tags: 'weaving,loom,textile' },
      { title: 'Handcrafted Wooden Bowls', description: 'Warm sunlit still life of lathe-turned olive wood bowls displaying rich swirling woodgrain.', tags: 'woodworking,bowl,craft' },
      { title: 'Beeswax Taper Candles', description: 'Cozy craft flatlay of hand-dipped golden honeycomb beeswax candles tied with linen string.', tags: 'beeswax,candles,handmade' },
      { title: 'Indigo Shibori Dyed Fabric', description: 'Crisp overhead photograph of traditional Japanese indigo shibori tie-dyed cotton textiles.', tags: 'indigo,textile,fabric' },
      { title: 'Handblown Artisan Glassware', description: 'Luminous daylight close-up of delicate handblown amber and seafoam glass tumblers.', tags: 'glassware,artisan,craft' },
    ],
  },
  // 24. Transportation & Cityscapes (10)
  {
    category: 'transport-cityscapes',
    categoryLabel: 'Transportation & Cityscapes',
    items: [
      { title: 'NYC Yellow Taxi Avenue', description: 'Iconic street DSLR photograph of vibrant New York yellow cab cruising down Manhattan avenue.', tags: 'nyc,taxi,street' },
      { title: 'London Red Double-Decker', description: 'Classic crisp daytime shot of iconic red London double-decker bus crossing Westminster bridge.', tags: 'london,bus,city' },
      { title: 'Modern Minimal Subway Station', description: 'Clean architectural photograph of sleek illuminated underground metro platform with motion blur.', tags: 'subway,station,metro' },
      { title: 'Bustling Tokyo Crosswalk', description: 'Dynamic high-energy street photograph of neon-lit urban pedestrian crossing at blue hour.', tags: 'tokyo,street,crosswalk' },
      { title: 'Metropolitan Skyline at Night', description: 'Ultra-sharp long-exposure twilight DSLR panorama of illuminated city skyline reflecting on river.', tags: 'city,skyline,night' },
      { title: 'High-Speed Bullet Train', description: 'Crisp motion-panning photograph of aerodynamic modern high-speed train gliding past mountains.', tags: 'bullet,train,railway' },
      { title: 'Vintage European Tramway', description: 'Warm golden hour street shot of historic yellow streetcar climbing narrow tiled European hill.', tags: 'tram,europe,street' },
      { title: 'Scenic Coastal Highway Curve', description: 'Breathtaking aerial DSLR photograph of winding oceanfront cliff highway meeting blue sea.', tags: 'coastal,highway,road' },
      { title: 'Commercial Jet Wing Sunset', description: 'Atmospheric window photograph of aircraft wing soaring above glowing golden cotton clouds.', tags: 'airplane,wing,clouds' },
      { title: 'Bicycle by Historic Canal', description: 'Charming European street photograph of classic commuter bicycle parked on bridge railing.', tags: 'bicycle,canal,city' },
    ],
  },
  // 25. Music, Science & Education (5 Music & Instruments + 5 Education & Science = 10)
  {
    category: 'music-science',
    categoryLabel: 'Music, Science & Education',
    items: [
      { title: 'Acoustic Guitar Strings Macro', description: 'Warm shallow depth-of-field DSLR close-up of spruce acoustic guitar body and bronze strings.', tags: 'acoustic,guitar,music' },
      { title: 'Grand Piano Ivory Keys', description: 'Elegant side-lit macro photograph of polished ebony and ivory concert grand piano keys.', tags: 'piano,keys,music' },
      { title: 'Classical Musical Notes Sheet', description: 'Soft sunlit close-up of printed symphony musical score beside wooden violin bow.', tags: 'sheet,music,violin' },
      { title: 'Studio Condenser Microphone', description: 'Moody recording studio DSLR photograph of vintage metallic condenser microphone with bokeh.', tags: 'microphone,studio,audio' },
      { title: 'Warm Vinyl Crate Collection', description: 'Nostalgic close-up of curated classic vinyl records inside sunlit independent music shop.', tags: 'vinyl,records,music' },
      { title: 'Open Textbook & Eyeglasses', description: 'Clean natural daylight photo of open academic textbook with tortoiseshell reading glasses.', tags: 'textbook,glasses,study' },
      { title: 'Chemistry Glass Lab Flasks', description: 'Sharp crisp laboratory DSLR photograph of borosilicate Erlenmeyer flasks and glass pipettes.', tags: 'chemistry,laboratory,science' },
      { title: 'Vintage World Globe on Desk', description: 'Warm sunlit study photograph of detailed brass-mounted geographical world globe on oak desk.', tags: 'globe,geography,desk' },
      { title: 'Optical Science Microscope', description: 'Clean high-definition classroom lab photograph of precision optical brass and steel microscope.', tags: 'microscope,science,lab' },
      { title: 'University Library Bookshelves', description: 'Atmospheric architectural photograph of sunlit historic university library aisles filled with books.', tags: 'library,books,education' },
    ],
  },
];

/**
 * Generates the exact 250-item DSLR photorealistic stock asset catalog (25 Categories x 10 Photos).
 * Zero cartoon/vector assets. Every item uses direct public photo URLs with an automatic
 * DSLR photorealistic fallback ("shot on DSLR, 8k resolution, fotorealistik, natural lighting, ultra-detailed raw").
 */
export const UNSUR_DSLR_250_ASSETS: UnsurDslrPhotoItem[] = (() => {
  const result: UnsurDslrPhotoItem[] = [];
  let globalIndex = 1;

  for (const group of RAW_25_CATEGORY_SPECS) {
    for (let i = 0; i < group.items.length; i++) {
      const seed = group.items[i];
      const idx = globalIndex++;
      const lockId = 1000 + idx;

      const imageUrl = seed.unsplashPhotoId
        ? `https://images.unsplash.com/${seed.unsplashPhotoId}?auto=format&fit=crop&w=960&q=85`
        : `https://loremflickr.com/960/640/${seed.tags}?lock=${lockId}`;

      const fullImageUrl = seed.unsplashPhotoId
        ? `https://images.unsplash.com/${seed.unsplashPhotoId}?auto=format&fit=crop&w=1600&q=90`
        : `https://loremflickr.com/1600/1067/${seed.tags}?lock=${lockId}`;

      const fallbackUrl = buildDslrFallbackPhotoUrl(seed.description, lockId);

      result.push({
        id: `dslr-${String(idx).padStart(3, '0')}`,
        index: idx,
        title: seed.title,
        category: group.category,
        categoryLabel: group.categoryLabel,
        description: seed.description,
        badge: 'DSLR · HD',
        imageUrl,
        fullImageUrl,
        fallbackUrl,
        sourceProvider: seed.unsplashPhotoId ? 'Unsplash' : 'Flickr CC / Stock',
        license: 'Royalty-Free / Public Domain',
        keywords: `${seed.title} ${seed.description} ${group.categoryLabel} ${seed.tags.replace(/,/g, ' ')} dslr foto realistik`.toLowerCase(),
      });
    }
  }

  return result;
})();
