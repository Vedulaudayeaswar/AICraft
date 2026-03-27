// ==================== CRAFTS DATA - 28 STATES ====================
const craftsData = {
  sarees: [
    {
      id: 1,
      title: "Banarasi Silk Saree",
      state: "Uttar Pradesh",
      location: "Varanasi",
      description:
        "Luxurious silk saree woven with intricate gold and silver brocade. Famous for its opulent Mughal-inspired patterns and wedding ceremonies.",
      fabric: "Pure Silk",
      famousFor: "Weddings & Festivals",
      rating: 9.5,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1764046412/search_images/2785cd09afe18bf7e4bff6ebd6b7184f0832c6cd.jpg",
      videoId: "U6GODMgahG8",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 2,
      title: "Kanjeevaram Silk Saree",
      state: "Tamil Nadu",
      location: "Kanchipuram",
      description:
        "Heavy silk saree known for its durability and rich temple borders. Made with pure mulberry silk and real gold zari threads.",
      fabric: "Mulberry Silk",
      famousFor: "Temple & Bridal Wear",
      rating: 9.7,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/012cfcfd0ec40afaa4fd6cb16ca0e544b81af159.jpg",
      videoId: "qBcnyB-BbQQ",
      gradient: "#f093fb, #f5576c",
    },
    {
      id: 3,
      title: "Paithani Silk Saree",
      state: "Maharashtra",
      location: "Paithan",
      description:
        "Hand-woven saree featuring a colorful peacock or lotus motif pallu. Made using ancient weaving techniques passed down generations.",
      fabric: "Pure Silk",
      famousFor: "Royal Heritage",
      rating: 9.3,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/124f8d385e7caa37670db6dd2464677b383e423e.jpg",
      videoId: "dGE9BrHXpy0",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 4,
      title: "Patola Silk Saree",
      state: "Gujarat",
      location: "Patan",
      description:
        "Double ikat woven saree with vibrant geometric patterns. Takes 6-8 months to create one saree with intricate tie-dye technique.",
      fabric: "Silk Ikat",
      famousFor: "Geometric Art",
      rating: 9.8,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/d1d071582c7bdc32ae749bb156fda515b9859566.jpg",
      videoId: "pD-Pxhwojzw",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 5,
      title: "Baluchari Silk Saree",
      state: "West Bengal",
      location: "Bishnupur",
      description:
        "Narrative saree depicting mythological scenes in the pallu. Rich silk with detailed brocade work telling ancient stories.",
      fabric: "Pure Silk",
      famousFor: "Storytelling Art",
      rating: 8.9,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/6d0f577650bcb61e1b2826410084e5185cc81368.jpg",
      videoId: "h9L9Ch8tcCo",
      gradient: "#667eea, #f5af19",
    },
    {
      id: 6,
      title: "Chanderi Silk Saree",
      state: "Madhya Pradesh",
      location: "Chanderi",
      description:
        "Lightweight saree with sheer texture and traditional motifs. Perfect blend of silk and cotton giving it a glossy transparent finish.",
      fabric: "Silk-Cotton Blend",
      famousFor: "Summer Elegance",
      rating: 8.8,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/9420fea5d68f360d08dd04596e96e3f4de4a4e44.jpg",
      videoId: "I60xbmVowp4",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 7,
      title: "Bandhani Saree",
      state: "Rajasthan",
      location: "Jaipur",
      description:
        "Tie-dye saree with thousands of tiny dots creating stunning patterns. Each dot is hand-tied before dyeing in vibrant colors.",
      fabric: "Silk/Cotton",
      famousFor: "Festive Celebrations",
      rating: 8.6,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/f09d890e455aac4db0e68b750527df060ac600a4.jpg",
      videoId: "4efyeHxIuOE",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 8,
      title: "Kasavu Saree",
      state: "Kerala",
      location: "Thrissur",
      description:
        "Traditional Kerala saree in cream with gold border. Simple yet elegant, worn during Onam festival and special occasions.",
      fabric: "Cotton",
      famousFor: "Kerala Traditions",
      rating: 8.4,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/04c356f271b416ca4b584ba846c38660c518d1d7.jpg",
      videoId: "OU8KEVd6QGY",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 9,
      title: "Pochampally Ikat Saree",
      state: "Telangana",
      location: "Pochampally",
      description:
        "UNESCO recognized ikat weaving with geometric designs. Made using resist-dyeing technique creating unique blur effect.",
      fabric: "Silk Ikat",
      famousFor: "UNESCO Heritage",
      rating: 8.7,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1764178484/search_images/494de46b259fd7809af57eb90e2443d572085035.jpg",
      videoId: "mNRXJSXYM-E",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 10,
      title: "Sambalpuri Saree",
      state: "Odisha",
      location: "Sambalpur",
      description:
        "Famous for Sambalpuri ikat patterns with traditional motifs. Each saree is a unique piece of art taking weeks to create.",
      fabric: "Silk/Cotton Ikat",
      famousFor: "Ikat Mastery",
      rating: 8.8,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/08844c46c47c418903f0671f41d93ecaa7e98243.jpg",
      videoId: "sYCGWdlzKwA",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 11,
      title: "Mysore Silk Saree",
      state: "Karnataka",
      location: "Mysore",
      description:
        "Pure silk saree with soft texture and elegant zari work. Known for its fine quality and royal legacy from Mysore palace.",
      fabric: "Pure Silk",
      famousFor: "Royal Mysore Silk",
      rating: 9.1,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322928/search_images/39f0fe2c565b831d9d14f7496db8c4b76894a14e.jpg",
      videoId: "UVqm5wRA2Hk",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 12,
      title: "Muga Silk Saree",
      state: "Assam",
      location: "Sualkuchi",
      description:
        "Golden silk saree made from rare muga silkworms. Extremely durable and gets better with age, exclusive to Assam.",
      fabric: "Muga Silk",
      famousFor: "Golden Silk",
      rating: 9.2,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322929/search_images/45fbcb8b2f72378e73f501d96c9afb3bb0af6cb8.jpg",
      videoId: "5v64kE0f52w",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 13,
      title: "Jamdani Saree",
      state: "Tripura",
      location: "Agartala",
      description:
        "Fine muslin saree with intricate hand-woven patterns. UNESCO recognized craft with delicate floral motifs.",
      fabric: "Fine Cotton",
      famousFor: "Muslin Weaving",
      rating: 8.9,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/012cfcfd0ec40afaa4fd6cb16ca0e544b81af159.jpg",
      videoId: "9bIwS6NxiMM",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 14,
      title: "Mekhela Chador",
      state: "Meghalaya",
      location: "Shillong",
      description:
        "Traditional two-piece garment with tribal motifs. Worn by Khasi and Garo communities during festivals.",
      fabric: "Cotton/Silk",
      famousFor: "Tribal Heritage",
      rating: 8.3,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/f09d890e455aac4db0e68b750527df060ac600a4.jpg",
      videoId: "d78L4R7YPvg",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 15,
      title: "Phanek Saree",
      state: "Manipur",
      location: "Imphal",
      description:
        "Cylindrical sarong-style saree with horizontal stripes. Traditional Meitei weaving with vibrant colors and patterns.",
      fabric: "Cotton",
      famousFor: "Meitei Culture",
      rating: 8.2,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1764178484/search_images/494de46b259fd7809af57eb90e2443d572085035.jpg",
      videoId: "6f0wNZWGT4I",
      gradient: "#ff9a9e, #fad0c4",
    },
    {
      id: 16,
      title: "Naga Shawl Saree",
      state: "Nagaland",
      location: "Kohima",
      description:
        "Bold tribal patterns with symbolic meanings. Each design represents different Naga tribes and their warrior heritage.",
      fabric: "Cotton",
      famousFor: "Warrior Symbols",
      rating: 8.4,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/f09d890e455aac4db0e68b750527df060ac600a4.jpg",
      videoId: "JKcZKTvO-1s",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 17,
      title: "Puanchei Saree",
      state: "Mizoram",
      location: "Aizawl",
      description:
        "Traditional Mizo saree with white and black stripes. Worn during important festivals and cultural ceremonies.",
      fabric: "Cotton",
      famousFor: "Mizo Festivals",
      rating: 8.1,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322929/search_images/45fbcb8b2f72378e73f501d96c9afb3bb0af6cb8.jpg",
      videoId: "fKqIWBnAu7o",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 18,
      title: "Monpa Weave Saree",
      state: "Arunachal Pradesh",
      location: "Tawang",
      description:
        "Handwoven saree by Monpa tribe with yak wool blend. Features traditional Buddhist symbols and mountain motifs.",
      fabric: "Wool Blend",
      famousFor: "Mountain Heritage",
      rating: 8.5,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/012cfcfd0ec40afaa4fd6cb16ca0e544b81af159.jpg",
      videoId: "uVmU3iA5tdM",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 19,
      title: "Sikkim Thangka Saree",
      state: "Sikkim",
      location: "Gangtok",
      description:
        "Inspired by Buddhist Thangka art with spiritual motifs. Handwoven with traditional Sikkimese patterns and colors.",
      fabric: "Silk/Cotton",
      famousFor: "Buddhist Art",
      rating: 8.6,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/d1d071582c7bdc32ae749bb156fda515b9859566.jpg",
      videoId: "TdD6PWN7J9o",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 20,
      title: "Pashmina Saree",
      state: "Jammu & Kashmir",
      location: "Srinagar",
      description:
        "Luxurious saree made from fine Pashmina wool. Known for its incredible softness and intricate Kashmiri embroidery.",
      fabric: "Pashmina Wool",
      famousFor: "Kashmiri Embroidery",
      rating: 9.4,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/f09d890e455aac4db0e68b750527df060ac600a4.jpg",
      videoId: "hP7Qe-upvyg",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 21,
      title: "Himachali Chamba Saree",
      state: "Himachal Pradesh",
      location: "Chamba",
      description:
        "Traditional saree with Chamba Rumal embroidery patterns. Features miniature paintings and floral designs.",
      fabric: "Cotton/Silk",
      famousFor: "Rumal Embroidery",
      rating: 8.3,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/012cfcfd0ec40afaa4fd6cb16ca0e544b81af159.jpg",
      videoId: "sBTTcj2eHAU",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 22,
      title: "Kullu Handloom Saree",
      state: "Uttarakhand",
      location: "Kullu Valley",
      description:
        "Colorful geometric patterns inspired by Himalayan landscapes. Handwoven with vibrant borders and traditional motifs.",
      fabric: "Wool/Cotton",
      famousFor: "Himalayan Patterns",
      rating: 8.2,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322928/search_images/39f0fe2c565b831d9d14f7496db8c4b76894a14e.jpg",
      videoId: "HiwPHuXNXQs",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 23,
      title: "Bhagalpuri Silk Saree",
      state: "Bihar",
      location: "Bhagalpur",
      description:
        "Tussar silk saree with natural golden texture. Known as 'Silk City' production with unique grainy feel.",
      fabric: "Tussar Silk",
      famousFor: "Natural Golden Silk",
      rating: 8.5,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/04c356f271b416ca4b584ba846c38660c518d1d7.jpg",
      videoId: "L_q8WS5O9tY",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 24,
      title: "Tussar Silk Saree",
      state: "Jharkhand",
      location: "Ranchi",
      description:
        "Wild silk saree with rich earthy tones. Made from wild silkworms giving it natural sheen and texture.",
      fabric: "Tussar Silk",
      famousFor: "Wild Silk",
      rating: 8.4,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322926/search_images/012cfcfd0ec40afaa4fd6cb16ca0e544b81af159.jpg",
      videoId: "hztqAIlh9kI",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 25,
      title: "Phulkari Saree",
      state: "Punjab",
      location: "Patiala",
      description:
        "Vibrant embroidered saree with floral patterns. Traditional Punjabi craft meaning 'flower work' with bright colors.",
      fabric: "Cotton",
      famousFor: "Floral Embroidery",
      rating: 8.7,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322927/search_images/f09d890e455aac4db0e68b750527df060ac600a4.jpg",
      videoId: "0yqgdJDq0-o",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 26,
      title: "Haryana Chope Saree",
      state: "Haryana",
      location: "Panipat",
      description:
        "Traditional red saree with golden embroidery worn by brides. Features intricate border work and festive designs.",
      fabric: "Silk/Cotton",
      famousFor: "Bridal Wear",
      rating: 8.1,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322925/search_images/9420fea5d68f360d08dd04596e96e3f4de4a4e44.jpg",
      videoId: "Y4O5HfIsDME",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 27,
      title: "Delhi Chikan Saree",
      state: "Delhi",
      location: "Old Delhi",
      description:
        "Elegant saree with delicate Chikankari embroidery. Features white thread work on pastel fabrics.",
      fabric: "Cotton/Georgette",
      famousFor: "Chikan Work",
      rating: 8.6,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1764178484/search_images/494de46b259fd7809af57eb90e2443d572085035.jpg",
      videoId: "mU7T1S6IWcY",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 28,
      title: "Kota Doria Saree",
      state: "Chhattisgarh",
      location: "Kota",
      description:
        "Lightweight transparent saree with checkered pattern. Perfect for summer with its breathable weave structure.",
      fabric: "Cotton-Silk",
      famousFor: "Summer Comfort",
      rating: 8.3,
      image:
        "https://pplx-res.cloudinary.com/image/upload/v1769322928/search_images/39f0fe2c565b831d9d14f7496db8c4b76894a14e.jpg",
      videoId: "H7Ri6MTKmzg",
      gradient: "#667eea, #764ba2",
    },
  ],

  sculptures: [
    {
      id: 1,
      title: "Konark Sun Temple Sculpture",
      state: "Odisha",
      location: "Konark",
      description:
        "Intricate stone carvings depicting celestial dancers and divine figures. UNESCO World Heritage Site with exquisite architectural sculptures.",
      material: "Black Granite",
      famousFor: "Temple Architecture",
      rating: 9.8,

      videoId: "Jn5_fHfkQ-I",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 2,
      title: "Nataraja Bronze Sculpture",
      state: "Tamil Nadu",
      location: "Chidambaram",
      description:
        "Iconic bronze statue of Lord Shiva in cosmic dance pose. Represents the rhythm of the universe with 108 dance poses.",
      material: "Bronze",
      famousFor: "Cosmic Dance",
      rating: 9.9,

      videoId: "CmV7j3SxoYw",
      gradient: "#f093fb, #f5576c",
    },
    {
      id: 3,
      title: "Elephanta Caves Sculpture",
      state: "Maharashtra",
      location: "Elephanta Island",
      description:
        "Massive rock-cut Shiva sculptures dating back to 5th century. Trimurti (three-faced Shiva) is 20 feet high masterpiece.",
      material: "Basalt Rock",
      famousFor: "Rock-Cut Art",
      rating: 9.7,

      videoId: "C6SmMjbsSWc",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 4,
      title: "Rani ki Vav Sculpture",
      state: "Gujarat",
      location: "Patan",
      description:
        "Ornate stepwell sculptures with 500+ major sculptures. UNESCO site showcasing Maru-Gurjara architectural style.",
      material: "Sandstone",
      famousFor: "Stepwell Carvings",
      rating: 9.6,

      videoId: "l7v3xthgurc",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 5,
      title: "Durga Idol (Kumartuli)",
      state: "West Bengal",
      location: "Kolkata",
      description:
        "Traditional clay sculpture of Goddess Durga. Handcrafted by artisans using centuries-old techniques for Durga Puja.",
      material: "Clay & Straw",
      famousFor: "Durga Puja",
      rating: 9.3,

      videoId: "D8vNuVFM4Xo",
      gradient: "#667eea, #f5af19",
    },
    {
      id: 6,
      title: "Khajuraho Temple Sculpture",
      state: "Madhya Pradesh",
      location: "Khajuraho",
      description:
        "Erotic temple sculptures showcasing human emotions. UNESCO site with intricate sandstone carvings of celestial beings.",
      material: "Sandstone",
      famousFor: "Temple Erotica",
      rating: 9.5,

      videoId: "Jn5_fHfkQ-I",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 7,
      title: "Marble Jain Sculpture",
      state: "Rajasthan",
      location: "Ranakpur",
      description:
        "Intricately carved white marble Jain Tirthankaras. 1444 uniquely carved pillars in Ranakpur Temple complex.",
      material: "White Marble",
      famousFor: "Jain Architecture",
      rating: 9.4,

      videoId: "C6SmMjbsSWc",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 8,
      title: "Kathakali Wooden Mask",
      state: "Kerala",
      location: "Thrissur",
      description:
        "Hand-carved wooden masks used in Kathakali dance. Vibrant colors depicting mythological characters with exaggerated expressions.",
      material: "Teak Wood",
      famousFor: "Dance Drama",
      rating: 8.8,

      videoId: "YplRaKayHBo",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 9,
      title: "Charminar Bronze Replica",
      state: "Telangana",
      location: "Hyderabad",
      description:
        "Miniature bronze sculptures of iconic Charminar monument. Detailed craftsmanship showcasing Qutb Shahi architecture.",
      material: "Bronze",
      famousFor: "Monument Replica",
      rating: 8.5,

      videoId: "l7v3xthgurc",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 10,
      title: "Pattachitra Wooden Sculpture",
      state: "Odisha",
      location: "Puri",
      description:
        "Hand-carved wooden idols of Lord Jagannath. Traditional craft using sacred neem wood with natural colors.",
      material: "Neem Wood",
      famousFor: "Jagannath Idols",
      rating: 9.1,

      videoId: "D8vNuVFM4Xo",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 11,
      title: "Hoysala Temple Sculpture",
      state: "Karnataka",
      location: "Belur",
      description:
        "Soapstone sculptures with intricate jewelry details. 12th-century masterpieces showing Hoysala architectural style.",
      material: "Soapstone",
      famousFor: "Temple Art",
      rating: 9.6,

      videoId: "l7v3xthgurc",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 12,
      title: "Bell Metal Craft",
      state: "Assam",
      location: "Sarthebari",
      description:
        "Traditional bell metal (kansa) sculptures and utensils. Ancient craft using brass and bronze alloy.",
      material: "Bell Metal",
      famousFor: "Metal Craft",
      rating: 8.6,

      videoId: "D8vNuVFM4Xo",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 13,
      title: "Terracotta Horse Sculpture",
      state: "Tamil Nadu",
      location: "Madurai",
      description:
        "Large terracotta horses placed as temple offerings. Symbol of protection dedicated to Ayyanar deity.",
      material: "Terracotta Clay",
      famousFor: "Temple Guardians",
      rating: 8.7,

      videoId: "D8vNuVFM4Xo",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 14,
      title: "Bamboo Sculpture",
      state: "Tripura",
      location: "Agartala",
      description:
        "Intricate bamboo craft sculptures and decorative items. Eco-friendly art showcasing tribal creativity.",
      material: "Bamboo",
      famousFor: "Eco Art",
      rating: 8.3,

      videoId: "X8fy07Qbfrw",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 15,
      title: "Stone Monolith Sculpture",
      state: "Meghalaya",
      location: "Shillong",
      description:
        "Ancient standing stones (menhirs) erected by Khasi tribes. Megalithic monuments representing ancestral worship.",
      material: "Stone",
      famousFor: "Megalithic Art",
      rating: 8.4,

      videoId: "Jn5_fHfkQ-I",
      gradient: "#ff9a9e, #fad0c4",
    },
    {
      id: 16,
      title: "Tribal Wood Carving",
      state: "Manipur",
      location: "Imphal",
      description:
        "Hand-carved wooden sculptures depicting tribal life. Traditional Meitei and Naga artistic expressions.",
      material: "Wood",
      famousFor: "Tribal Art",
      rating: 8.5,

      videoId: "YplRaKayHBo",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 17,
      title: "Naga Warrior Sculpture",
      state: "Nagaland",
      location: "Kohima",
      description:
        "Wooden sculptures of Naga warriors with traditional attire. Depicts headhunting history and tribal valor.",
      material: "Wood",
      famousFor: "Warrior Heritage",
      rating: 8.6,

      videoId: "X8fy07Qbfrw",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 18,
      title: "Bamboo Idol Sculpture",
      state: "Mizoram",
      location: "Aizawl",
      description:
        "Traditional Mizo bamboo craft sculptures. Depicts cultural symbols and festival decorations.",
      material: "Bamboo",
      famousFor: "Festival Art",
      rating: 8.2,

      videoId: "X8fy07Qbfrw",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 19,
      title: "Buddhist Monastery Sculpture",
      state: "Arunachal Pradesh",
      location: "Tawang",
      description:
        "Wooden and clay Buddhist sculptures in monasteries. Tibetan influence with intricate deity representations.",
      material: "Wood & Clay",
      famousFor: "Buddhist Art",
      rating: 8.9,

      videoId: "Jn5_fHfkQ-I",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 20,
      title: "Walnut Wood Carving",
      state: "Jammu & Kashmir",
      location: "Srinagar",
      description:
        "Exquisite walnut wood sculptures with Kashmiri motifs. Delicate floral patterns and Chinar leaf designs.",
      material: "Walnut Wood",
      famousFor: "Wood Carving",
      rating: 9.2,

      videoId: "YplRaKayHBo",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 21,
      title: "Chamba Rumal Sculpture",
      state: "Himachal Pradesh",
      location: "Chamba",
      description:
        "Miniature clay and wood sculptures inspired by Chamba art. Traditional Pahari style representations.",
      material: "Clay & Wood",
      famousFor: "Pahari Art",
      rating: 8.4,

      videoId: "NmEtGwdE_cs",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 22,
      title: "Stone Temple Sculpture",
      state: "Uttarakhand",
      location: "Kedarnath",
      description:
        "Ancient stone sculptures in Himalayan temples. Depicts deities carved from local mountain rocks.",
      material: "Mountain Stone",
      famousFor: "Temple Deities",
      rating: 8.8,

      videoId: "l7v3xthgurc",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 23,
      title: "Madhubani Clay Sculpture",
      state: "Bihar",
      location: "Madhubani",
      description:
        "Clay sculptures painted with traditional Madhubani art. Colorful deities and folk characters.",
      material: "Clay",
      famousFor: "Folk Art",
      rating: 8.5,

      videoId: "D8vNuVFM4Xo",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 24,
      title: "Tribal Stone Sculpture",
      state: "Jharkhand",
      location: "Ranchi",
      description:
        "Stone sculptures depicting tribal deities. Ancient Adivasi art forms preserved through generations.",
      material: "Stone",
      famousFor: "Tribal Deities",
      rating: 8.3,

      videoId: "D8vNuVFM4Xo",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 25,
      title: "Punjabi Phulkari Sculpture",
      state: "Punjab",
      location: "Patiala",
      description:
        "Clay sculptures decorated with Phulkari patterns. Represents Punjab's vibrant cultural heritage.",
      material: "Clay",
      famousFor: "Cultural Art",
      rating: 8.4,

      videoId: "YplRaKayHBo",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 26,
      title: "Bronze Bull Sculpture",
      state: "Haryana",
      location: "Rewari",
      description:
        "Bronze sculptures of bulls representing agricultural heritage. Traditional metalworking craft.",
      material: "Bronze",
      famousFor: "Agricultural Symbol",
      rating: 8.2,

      videoId: "CmV7j3SxoYw",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 27,
      title: "Qutub Minar Replica",
      state: "Delhi",
      location: "Delhi",
      description:
        "Miniature stone replicas of iconic Qutub Minar. Showcases Indo-Islamic architectural details.",
      material: "Sandstone",
      famousFor: "Monument Art",
      rating: 8.6,

      videoId: "Jn5_fHfkQ-I",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 28,
      title: "Bastar Iron Craft",
      state: "Chhattisgarh",
      location: "Bastar",
      description:
        "Traditional Dhokra metal casting sculptures. Ancient lost-wax technique creating tribal figurines.",
      material: "Iron & Brass",
      famousFor: "Dhokra Art",
      rating: 8.7,

      videoId: "D8vNuVFM4Xo",
      gradient: "#667eea, #764ba2",
    },
  ],

  paintings: [
    {
      id: 1,
      title: "Madhubani Painting",
      state: "Bihar",
      location: "Madhubani",
      description:
        "Traditional folk art with intricate geometric patterns. Created using fingers, twigs, and natural dyes depicting mythology.",
      medium: "Natural Dyes",
      famousFor: "Folk Art",
      rating: 9.4,

      videoId: "rzEe9AKSTcI",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 2,
      title: "Tanjore Painting",
      state: "Tamil Nadu",
      location: "Thanjavur",
      description:
        "Classical South Indian painting with gold foil work. Rich colors and embedded precious stones depicting deities.",
      medium: "Gold Foil & Gems",
      famousFor: "Gold Embellishment",
      rating: 9.6,

      videoId: "rilmVMt7dfg",
      gradient: "#f093fb, #f5576c",
    },
    {
      id: 3,
      title: "Warli Painting",
      state: "Maharashtra",
      location: "Thane",
      description:
        "Tribal art with simple geometric shapes depicting daily life. White rice paste on mud walls showing harvest and festivals.",
      medium: "Rice Paste",
      famousFor: "Tribal Art",
      rating: 9.2,

      videoId: "rzEe9AKSTcI",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 4,
      title: "Pattachitra Painting",
      state: "Odisha",
      location: "Puri",
      description:
        "Ancient cloth-based scroll painting depicting mythological narratives. Intricate details with natural colors and fine brushwork.",
      medium: "Natural Colors",
      famousFor: "Scroll Art",
      rating: 9.5,

      videoId: "rilmVMt7dfg",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 5,
      title: "Pichwai Painting",
      state: "Rajasthan",
      location: "Nathdwara",
      description:
        "Devotional paintings of Lord Krishna on cloth. Rich colors depicting Krishna's life with lotus and peacock motifs.",
      medium: "Cloth & Colors",
      famousFor: "Krishna Art",
      rating: 9.3,

      videoId: "rzEe9AKSTcI",
      gradient: "#667eea, #f5af19",
    },
    {
      id: 6,
      title: "Gond Painting",
      state: "Madhya Pradesh",
      location: "Bhopal",
      description:
        "Tribal art with intricate dots and lines creating vibrant patterns. Depicts flora, fauna, and tribal mythology.",
      medium: "Acrylic",
      famousFor: "Dot Art",
      rating: 9.1,

      videoId: "rilmVMt7dfg",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 7,
      title: "Miniature Painting",
      state: "Rajasthan",
      location: "Udaipur",
      description:
        "Highly detailed small-scale paintings with fine brushwork. Depicts royal courts, hunting scenes, and romantic tales.",
      medium: "Watercolor",
      famousFor: "Royal Art",
      rating: 9.4,

      videoId: "rzEe9AKSTcI",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 8,
      title: "Kerala Mural Painting",
      state: "Kerala",
      location: "Thrissur",
      description:
        "Ancient temple wall paintings with vivid colors. Depicts Hindu mythology with distinctive facial features and ornaments.",
      medium: "Mineral Colors",
      famousFor: "Temple Murals",
      rating: 9.5,

      videoId: "rilmVMt7dfg",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 9,
      title: "Kalamkari Painting",
      state: "Telangana",
      location: "Srikalahasti",
      description:
        "Hand-painted cotton textile art using natural dyes. Depicts mythological stories with pen-like bamboo stick.",
      medium: "Natural Dyes",
      famousFor: "Textile Art",
      rating: 9.0,

      videoId: "rzEe9AKSTcI",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 10,
      title: "Mysore Painting",
      state: "Karnataka",
      location: "Mysore",
      description:
        "Classical South Indian painting with gold leaf and bright colors. Depicts Hindu gods and goddesses with delicate gesso work.",
      medium: "Gold Leaf",
      famousFor: "Classical Art",
      rating: 9.4,

      videoId: "rilmVMt7dfg",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 11,
      title: "Kalighat Painting",
      state: "West Bengal",
      location: "Kolkata",
      description:
        "Folk art depicting gods, goddesses, and social themes. Simple bold lines with vibrant colors on paper.",
      medium: "Watercolor",
      famousFor: "Folk Satire",
      rating: 8.8,

      videoId: "rzEe9AKSTcI",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 12,
      title: "Phad Painting",
      state: "Rajasthan",
      location: "Bhilwara",
      description:
        "Scroll painting narrating folk deities' heroic deeds. Vegetable colors on cloth depicting Pabuji and Devnarayan stories.",
      medium: "Vegetable Dyes",
      famousFor: "Narrative Scrolls",
      rating: 8.9,

      videoId: "rilmVMt7dfg",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 13,
      title: "Saura Painting",
      state: "Odisha",
      location: "Rayagada",
      description:
        "Tribal wall art depicting daily life and rituals. Made with natural pigments showing humans, animals, and trees.",
      medium: "Natural Pigments",
      famousFor: "Tribal Rituals",
      rating: 8.6,

      videoId: "rzEe9AKSTcI",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 14,
      title: "Cheriyal Scroll Painting",
      state: "Telangana",
      location: "Cheriyal",
      description:
        "Narrative scroll paintings depicting local folklore. Bold colors and stylized figures telling mythological stories.",
      medium: "Natural Colors",
      famousFor: "Scroll Stories",
      rating: 8.7,

      videoId: "rilmVMt7dfg",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 15,
      title: "Thangka Painting",
      state: "Sikkim",
      location: "Gangtok",
      description:
        "Tibetan Buddhist scroll painting on cotton or silk. Depicts Buddha, mandalas, and deities with intricate details.",
      medium: "Mineral Colors",
      famousFor: "Buddhist Art",
      rating: 9.3,

      videoId: "rzEe9AKSTcI",
      gradient: "#ff9a9e, #fad0c4",
    },
    {
      id: 16,
      title: "Kangra Painting",
      state: "Himachal Pradesh",
      location: "Kangra",
      description:
        "Pahari miniature painting style depicting Radha-Krishna romance. Soft colors and delicate brushwork showing court life.",
      medium: "Watercolor",
      famousFor: "Pahari Art",
      rating: 9.1,

      videoId: "rilmVMt7dfg",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 17,
      title: "Patua Scroll Painting",
      state: "West Bengal",
      location: "Nadia",
      description:
        "Narrative scroll paintings by traveling artists. Depicts mythological and contemporary social stories with songs.",
      medium: "Natural Colors",
      famousFor: "Singing Scrolls",
      rating: 8.5,

      videoId: "rzEe9AKSTcI",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 18,
      title: "Mandana Art",
      state: "Rajasthan",
      location: "Mewar",
      description:
        "Wall and floor paintings with geometric patterns. Created during festivals using natural colors and cow dung base.",
      medium: "Natural Pigments",
      famousFor: "Floor Art",
      rating: 8.4,

      videoId: "rilmVMt7dfg",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 19,
      title: "Kohbar Painting",
      state: "Bihar",
      location: "Mithila",
      description:
        "Ceremonial wall art for wedding chambers. Depicts fertility symbols and auspicious motifs in vibrant colors.",
      medium: "Natural Dyes",
      famousFor: "Wedding Art",
      rating: 8.6,

      videoId: "rzEe9AKSTcI",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 20,
      title: "Paper Mache Painting",
      state: "Jammu & Kashmir",
      location: "Srinagar",
      description:
        "Hand-painted paper mache artifacts with floral designs. Traditional Kashmiri craft with intricate Persian motifs.",
      medium: "Acrylic",
      famousFor: "Kashmiri Craft",
      rating: 9.0,

      videoId: "rilmVMt7dfg",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 21,
      title: "Aipan Painting",
      state: "Uttarakhand",
      location: "Almora",
      description:
        "Traditional floor art with geometric patterns. Created using rice paste and red earth during festivals and rituals.",
      medium: "Rice Paste",
      famousFor: "Ritual Art",
      rating: 8.3,

      videoId: "rzEe9AKSTcI",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 22,
      title: "Sohrai Painting",
      state: "Jharkhand",
      location: "Hazaribagh",
      description:
        "Tribal harvest festival art on mud walls. Depicts animals and nature using local soil and natural colors.",
      medium: "Natural Soil",
      famousFor: "Harvest Art",
      rating: 8.7,

      videoId: "rilmVMt7dfg",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 23,
      title: "Kashmiri Papier Mache Art",
      state: "Jammu & Kashmir",
      location: "Srinagar",
      description:
        "Decorative boxes and vases with intricate paintings. Persian-influenced floral motifs in vibrant colors.",
      medium: "Oil Colors",
      famousFor: "Decorative Art",
      rating: 8.9,

      videoId: "rzEe9AKSTcI",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 24,
      title: "Basohli Painting",
      state: "Jammu & Kashmir",
      location: "Basohli",
      description:
        "Bold miniature paintings with vivid colors. Depicts Ramayana and Bhagavata with distinctive facial features.",
      medium: "Opaque Colors",
      famousFor: "Bold Miniatures",
      rating: 8.8,

      videoId: "rilmVMt7dfg",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 25,
      title: "Assamese Manuscript Painting",
      state: "Assam",
      location: "Guwahati",
      description:
        "Traditional paintings on sanchi bark manuscripts. Depicts Vaishnava mythology with natural pigments.",
      medium: "Natural Pigments",
      famousFor: "Manuscript Art",
      rating: 8.5,

      videoId: "rzEe9AKSTcI",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 26,
      title: "Lepakshi Mural",
      state: "Andhra Pradesh",
      location: "Lepakshi",
      description:
        "Ancient temple ceiling paintings depicting Ramayana. Vibrant colors preserved for centuries in Veerabhadra temple.",
      medium: "Mineral Colors",
      famousFor: "Temple Ceiling",
      rating: 9.2,

      videoId: "rilmVMt7dfg",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 27,
      title: "Thanjavur Glass Painting",
      state: "Tamil Nadu",
      location: "Thanjavur",
      description:
        "Reverse glass painting technique with gold foil. Depicts Hindu deities with gem-studded embellishments.",
      medium: "Glass & Gold",
      famousFor: "Reverse Glass Art",
      rating: 8.9,

      videoId: "rzEe9AKSTcI",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 28,
      title: "Mata Ni Pachedi",
      state: "Gujarat",
      location: "Ahmedabad",
      description:
        "Temple cloth paintings dedicated to Mother Goddess. Hand-block printed and painted with natural dyes.",
      medium: "Natural Dyes",
      famousFor: "Temple Cloth",
      rating: 8.8,

      videoId: "rilmVMt7dfg",
      gradient: "#667eea, #764ba2",
    },
  ],

  pottery: [
    {
      id: 1,
      title: "Blue Pottery",
      state: "Rajasthan",
      location: "Jaipur",
      description:
        "Turquoise blue glazed pottery with Persian influence. No clay used, made from quartz stone powder and glass.",
      technique: "Glazing",
      famousFor: "Blue Glaze",
      rating: 9.3,

      videoId: "jRPgDKRo59s",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 2,
      title: "Terracotta Pottery",
      state: "West Bengal",
      location: "Bishnupur",
      description:
        "Traditional red clay pottery with temple horse figurines. Ancient craft depicting deities and folk art.",
      technique: "Hand Molding",
      famousFor: "Temple Horses",
      rating: 9.0,

      videoId: "UI6CfJbDNvY",
      gradient: "#f093fb, #f5576c",
    },
    {
      id: 3,
      title: "Khurja Pottery",
      state: "Uttar Pradesh",
      location: "Khurja",
      description:
        "Glazed ceramic pottery with intricate designs. India's largest pottery hub producing dinnerware and decorative items.",
      technique: "Ceramic Glazing",
      famousFor: "Ceramic City",
      rating: 8.8,

      videoId: "jRPgDKRo59s",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 4,
      title: "Longpi Pottery",
      state: "Manipur",
      location: "Ukhrul",
      description:
        "Black pottery made without potter's wheel. Uses serpentinite rock and weathered stone, naturally black in color.",
      technique: "Hand Beaten",
      famousFor: "Black Stone Pottery",
      rating: 9.2,

      videoId: "UI6CfJbDNvY",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 5,
      title: "Kagzi Pottery",
      state: "Himachal Pradesh",
      location: "Andretta",
      description:
        "Paper-thin pottery inspired by British studio pottery. Contemporary design with traditional Indian techniques.",
      technique: "Wheel Throwing",
      famousFor: "Thin Walls",
      rating: 8.6,

      videoId: "jRPgDKRo59s",
      gradient: "#667eea, #f5af19",
    },
    {
      id: 6,
      title: "Black Pottery (Nizamabad)",
      state: "Uttar Pradesh",
      location: "Nizamabad",
      description:
        "Shiny black pottery with silver patterns. Unique reduction firing technique creating metallic sheen.",
      technique: "Reduction Firing",
      famousFor: "Black Sheen",
      rating: 9.1,

      videoId: "UI6CfJbDNvY",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 7,
      title: "Pokkali Pottery",
      state: "Kerala",
      location: "Kochi",
      description:
        "Traditional cooking vessels made from local clay. Used for authentic Kerala cuisine preserving traditional taste.",
      technique: "Coil Building",
      famousFor: "Cooking Vessels",
      rating: 8.4,

      videoId: "jRPgDKRo59s",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 8,
      title: "Kondapalli Toys",
      state: "Andhra Pradesh",
      location: "Kondapalli",
      description:
        "Colorful wooden toys with clay and cloth. Depicts mythological characters and village life.",
      technique: "Clay Modeling",
      famousFor: "Folk Toys",
      rating: 8.7,

      videoId: "UI6CfJbDNvY",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 9,
      title: "Gorakhpur Terracotta",
      state: "Uttar Pradesh",
      location: "Gorakhpur",
      description:
        "Traditional terracotta pottery depicting rural life. Hand-molded items including vessels, lamps, and figurines.",
      technique: "Hand Modeling",
      famousFor: "Rural Art",
      rating: 8.3,

      videoId: "jRPgDKRo59s",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 10,
      title: "Manipuri Black Pottery",
      state: "Manipur",
      location: "Longpi",
      description:
        "UNESCO recognized black stone pottery. Made without wheel or kiln, using unique serpentine stone.",
      technique: "Stone Pottery",
      famousFor: "UNESCO Heritage",
      rating: 9.4,

      videoId: "UI6CfJbDNvY",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 11,
      title: "Chunar Pottery",
      state: "Uttar Pradesh",
      location: "Chunar",
      description:
        "Black clay pottery with metallic luster. Ancient craft dating back to Mauryan period.",
      technique: "Black Clay",
      famousFor: "Historical Craft",
      rating: 8.5,

      videoId: "jRPgDKRo59s",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 12,
      title: "Panchmura Horse",
      state: "West Bengal",
      location: "Panchmura",
      description:
        "Terracotta horses used as temple offerings. Symbol of speed and vitality in rural Bengal.",
      technique: "Terracotta Molding",
      famousFor: "Bankura Horse",
      rating: 9.0,

      videoId: "UI6CfJbDNvY",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 13,
      title: "Pottery of Andretta",
      state: "Himachal Pradesh",
      location: "Andretta",
      description:
        "Contemporary studio pottery blending Eastern and Western styles. Founded by Sardar Gurcharan Singh.",
      technique: "Studio Pottery",
      famousFor: "Contemporary Art",
      rating: 8.6,

      videoId: "jRPgDKRo59s",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 14,
      title: "Kinnal Craft Pottery",
      state: "Karnataka",
      location: "Kinnal",
      description:
        "Wooden and clay toys painted with natural colors. Depicts Hindu deities and mythological scenes.",
      technique: "Clay & Wood",
      famousFor: "Religious Art",
      rating: 8.4,

      videoId: "UI6CfJbDNvY",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 15,
      title: "Alwar Kagzi Pottery",
      state: "Rajasthan",
      location: "Alwar",
      description:
        "Extremely thin pottery resembling paper. Delicate craftsmanship requiring years of expertise.",
      technique: "Paper-Thin Molding",
      famousFor: "Delicate Work",
      rating: 8.9,

      videoId: "jRPgDKRo59s",
      gradient: "#ff9a9e, #fad0c4",
    },
    {
      id: 16,
      title: "Pembarthi Metal Craft",
      state: "Telangana",
      location: "Pembarthi",
      description:
        "Sheet metal craft creating decorative items. Traditional brass work depicting deities and vessels.",
      technique: "Metal Embossing",
      famousFor: "Brass Work",
      rating: 8.5,

      videoId: "UI6CfJbDNvY",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 17,
      title: "Blue Art Pottery Delhi",
      state: "Delhi",
      location: "Delhi",
      description:
        "Modern studio pottery with traditional blue glaze. Contemporary designs with ancient techniques.",
      technique: "Studio Glazing",
      famousFor: "Modern Pottery",
      rating: 8.3,

      videoId: "jRPgDKRo59s",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 18,
      title: "Terracotta Temples of Bishnupur",
      state: "West Bengal",
      location: "Bishnupur",
      description:
        "Temple terracotta panels depicting Ramayana and Krishna Leela. Intricate architectural pottery art.",
      technique: "Panel Carving",
      famousFor: "Temple Art",
      rating: 9.3,

      videoId: "UI6CfJbDNvY",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 19,
      title: "Kumbharwada Pottery",
      state: "Gujarat",
      location: "Ahmedabad",
      description:
        "Traditional potter's colony creating earthen vessels. Age-old techniques passed through generations.",
      technique: "Wheel Pottery",
      famousFor: "Earthen Vessels",
      rating: 8.2,

      videoId: "jRPgDKRo59s",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 20,
      title: "Chinhat Pottery",
      state: "Uttar Pradesh",
      location: "Lucknow",
      description:
        "Traditional pottery village creating utilitarian vessels. Known for terracotta cooking pots and water storage.",
      technique: "Traditional Wheel",
      famousFor: "Cooking Pots",
      rating: 8.1,

      videoId: "UI6CfJbDNvY",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 21,
      title: "Molela Terracotta",
      state: "Rajasthan",
      location: "Molela",
      description:
        "Terracotta plaques depicting folk deities. Created for tribal communities' ritual worship.",
      technique: "Relief Molding",
      famousFor: "Votive Plaques",
      rating: 8.6,

      videoId: "jRPgDKRo59s",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 22,
      title: "Dhokra Metal Pottery",
      state: "Chhattisgarh",
      location: "Bastar",
      description:
        "Ancient lost-wax metal casting technique. Creates tribal figurines and decorative vessels.",
      technique: "Lost-Wax Casting",
      famousFor: "Tribal Metal Art",
      rating: 9.0,

      videoId: "UI6CfJbDNvY",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 23,
      title: "Aranmula Metal Mirror Craft",
      state: "Kerala",
      location: "Aranmula",
      description:
        "Unique metal mirrors made from bell metal alloy. GI tagged craft requiring precise metallurgy.",
      technique: "Metal Polishing",
      famousFor: "Metal Mirrors",
      rating: 9.5,

      videoId: "jRPgDKRo59s",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 24,
      title: "Pottery of Gwalior",
      state: "Madhya Pradesh",
      location: "Gwalior",
      description:
        "Traditional pottery creating storage vessels and decorative items. Known for terracotta diyas during Diwali.",
      technique: "Coil & Wheel",
      famousFor: "Festival Lamps",
      rating: 8.3,

      videoId: "UI6CfJbDNvY",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 25,
      title: "Pottery of Puri",
      state: "Odisha",
      location: "Puri",
      description:
        "Temple pottery creating vessels for Jagannath temple rituals. Sacred craft following strict traditions.",
      technique: "Ritual Pottery",
      famousFor: "Temple Vessels",
      rating: 8.7,

      videoId: "jRPgDKRo59s",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 26,
      title: "Nilambur Pottery",
      state: "Kerala",
      location: "Nilambur",
      description:
        "Traditional pottery creating water pots and cooking vessels. Eco-friendly clay sourced from local rivers.",
      technique: "River Clay Pottery",
      famousFor: "Water Pots",
      rating: 8.2,

      videoId: "UI6CfJbDNvY",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 27,
      title: "Pottery of Kutch",
      state: "Gujarat",
      location: "Kutch",
      description:
        "Decorative pottery with mirror work and tribal motifs. Colorful vessels used in Kutchi homes.",
      technique: "Mirror Embedding",
      famousFor: "Tribal Pottery",
      rating: 8.5,

      videoId: "jRPgDKRo59s",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 28,
      title: "Pottery of Pondicherry",
      state: "Puducherry",
      location: "Pondicherry",
      description:
        "French-influenced contemporary pottery studio. Blends European techniques with Indian aesthetics.",
      technique: "Studio Pottery",
      famousFor: "French Fusion",
      rating: 8.4,

      videoId: "UI6CfJbDNvY",
      gradient: "#667eea, #764ba2",
    },
  ],

  woodwork: [
    {
      id: 1,
      title: "Sandalwood Carving",
      state: "Karnataka",
      location: "Mysore",
      description:
        "Intricate carvings on fragrant sandalwood. Delicate sculptures, jewelry boxes, and decorative items.",
      wood: "Sandalwood",
      famousFor: "Fragrant Art",
      rating: 9.6,

      videoId: "YplRaKayHBo",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 2,
      title: "Saharanpur Wood Carving",
      state: "Uttar Pradesh",
      location: "Saharanpur",
      description:
        "Intricate carved wooden furniture and decorative panels. Known for detailed floral and geometric patterns.",
      wood: "Sheesham",
      famousFor: "Furniture Carving",
      rating: 9.2,

      videoId: "NmEtGwdE_cs",
      gradient: "#f093fb, #f5576c",
    },
    {
      id: 3,
      title: "Chennapatna Toys",
      state: "Karnataka",
      location: "Chennapatna",
      description:
        "Colorful wooden toys lacquered with natural dyes. Eco-friendly traditional craft safe for children.",
      wood: "Ivory Wood",
      famousFor: "Lacquer Toys",
      rating: 9.0,

      videoId: "YplRaKayHBo",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 4,
      title: "Etikoppaka Toys",
      state: "Andhra Pradesh",
      location: "Etikoppaka",
      description:
        "Turned wooden toys colored with natural lac dyes. GI tagged eco-friendly craft with vibrant colors.",
      wood: "Ankudu Wood",
      famousFor: "Lac Turning",
      rating: 8.8,

      videoId: "a1N6zZv4QJI",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 5,
      title: "Walnut Wood Carving",
      state: "Jammu & Kashmir",
      location: "Srinagar",
      description:
        "Exquisite carved walnut wood furniture and screens. Intricate floral and Chinar leaf motifs.",
      wood: "Walnut",
      famousFor: "Kashmir Carving",
      rating: 9.5,

      videoId: "7ZGLJdTrGSg",
      gradient: "#667eea, #f5af19",
    },
    {
      id: 6,
      title: "Chettinad Wood Carving",
      state: "Tamil Nadu",
      location: "Karaikudi",
      description:
        "Traditional carved wooden pillars and doors. Features mythological figures and temple architecture.",
      wood: "Burma Teak",
      famousFor: "Mansion Architecture",
      rating: 9.1,

      videoId: "YplRaKayHBo",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 7,
      title: "Naga Woodcraft",
      state: "Nagaland",
      location: "Kohima",
      description:
        "Tribal wooden sculptures depicting warriors and village life. Bold geometric patterns with cultural significance.",
      wood: "Local Hardwood",
      famousFor: "Tribal Sculptures",
      rating: 8.6,

      videoId: "7SM38YUcem0",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 8,
      title: "Nirmal Toys",
      state: "Telangana",
      location: "Nirmal",
      description:
        "Wooden toys and furniture with Persian-influenced paintings. Gold leaf work on vibrant backgrounds.",
      wood: "Soft Wood",
      famousFor: "Painted Toys",
      rating: 8.7,

      videoId: "a1N6zZv4QJI",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 9,
      title: "Bamboo Craft",
      state: "Tripura",
      location: "Agartala",
      description:
        "Versatile bamboo products from furniture to decorative items. Sustainable craft using local bamboo.",
      wood: "Bamboo",
      famousFor: "Eco Craft",
      rating: 8.4,

      videoId: "X8fy07Qbfrw",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 10,
      title: "Varanasi Wood Inlay",
      state: "Uttar Pradesh",
      location: "Varanasi",
      description:
        "Wooden boxes with brass and mother-of-pearl inlay. Intricate geometric and floral patterns.",
      wood: "Rosewood",
      famousFor: "Inlay Work",
      rating: 9.0,

      videoId: "Pgd-dbt2FXI",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 11,
      title: "Hale Wood Carving",
      state: "Karnataka",
      location: "Hale",
      description:
        "Traditional Hoysala-style temple wood carvings. Depicts deities with intricate jewelry and ornaments.",
      wood: "Teak",
      famousFor: "Temple Panels",
      rating: 8.9,

      videoId: "7ZGLJdTrGSg",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 12,
      title: "Assam Wood Craft",
      state: "Assam",
      location: "Guwahati",
      description:
        "Traditional wooden masks and furniture. Depicts mythological characters from Assamese culture.",
      wood: "Gamari Wood",
      famousFor: "Cultural Masks",
      rating: 8.5,

      videoId: "BigwWN3RW5Y",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 13,
      title: "Kondapalli Wooden Toys",
      state: "Andhra Pradesh",
      location: "Kondapalli",
      description:
        "Light wooden toys depicting village scenes and deities. Colorful craft using Tella Poniki wood.",
      wood: "Tella Poniki",
      famousFor: "Village Toys",
      rating: 8.8,

      videoId: "X8fy07Qbfrw",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 14,
      title: "Bhavnagar Wood Carving",
      state: "Gujarat",
      location: "Bhavnagar",
      description:
        "Ornate carved wooden doors and window frames. Features peacock and floral motifs.",
      wood: "Teak",
      famousFor: "Architectural Carving",
      rating: 8.6,

      videoId: "YplRaKayHBo",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 15,
      title: "Kinhal Wood Craft",
      state: "Karnataka",
      location: "Kinhal",
      description:
        "Wooden toys and decorative items with natural colors. Depicts Hindu deities and mythological scenes.",
      wood: "Soft Wood",
      famousFor: "Religious Art",
      rating: 8.4,

      videoId: "BigwWN3RW5Y",
      gradient: "#ff9a9e, #fad0c4",
    },
    {
      id: 16,
      title: "Manipur Woodcarving",
      state: "Manipur",
      location: "Imphal",
      description:
        "Traditional carved wooden pillars and furniture. Features Meitei cultural motifs and designs.",
      wood: "Local Hardwood",
      famousFor: "Cultural Carving",
      rating: 8.5,

      videoId: "X8fy07Qbfrw",
      gradient: "#667eea, #764ba2",
    },
    {
      id: 17,
      title: "Meghalaya Bamboo Craft",
      state: "Meghalaya",
      location: "Shillong",
      description:
        "Bamboo baskets and household items. Traditional Khasi and Garo weaving techniques.",
      wood: "Bamboo",
      famousFor: "Basket Weaving",
      rating: 8.3,

      videoId: "BigwWN3RW5Y",
      gradient: "#30cfd0, #330867",
    },
    {
      id: 18,
      title: "Thanjavur Bommai",
      state: "Tamil Nadu",
      location: "Thanjavur",
      description:
        "Wooden bobblehead dolls that never fall. Traditional craft with weighted base principle.",
      wood: "Soft Wood",
      famousFor: "Bobblehead Dolls",
      rating: 8.7,

      videoId: "NmEtGwdE_cs",
      gradient: "#74ebd5, #acb6e5",
    },
    {
      id: 19,
      title: "Monpa Wood Carving",
      state: "Arunachal Pradesh",
      location: "Tawang",
      description:
        "Buddhist monastery wooden carvings. Features prayer wheels and deity panels.",
      wood: "Local Wood",
      famousFor: "Monastery Art",
      rating: 8.6,

      videoId: "YplRaKayHBo",
      gradient: "#fdc830, #f37335",
    },
    {
      id: 20,
      title: "Sikkim Wood Carving",
      state: "Sikkim",
      location: "Gangtok",
      description:
        "Traditional Lepcha and Bhutia wood carvings. Depicts Buddhist symbols and mountain motifs.",
      wood: "Pine",
      famousFor: "Buddhist Panels",
      rating: 8.5,

      videoId: "a1N6zZv4QJI",
      gradient: "#fa709a, #fee140",
    },
    {
      id: 21,
      title: "Himachali Wood Carving",
      state: "Himachal Pradesh",
      location: "Manali",
      description:
        "Mountain temple wood carvings with Pahari style. Features deities and geometric patterns.",
      wood: "Deodar",
      famousFor: "Temple Carving",
      rating: 8.7,

      videoId: "X8fy07Qbfrw",
      gradient: "#4facfe, #00f2fe",
    },
    {
      id: 22,
      title: "Uttarakhand Wood Craft",
      state: "Uttarakhand",
      location: "Almora",
      description:
        "Intricate wooden idols and decorative items. Features temple-style carvings and folk art.",
      wood: "Deodar",
      famousFor: "Kumaoni Carving",
      rating: 8.4,

      videoId: "BigwWN3RW5Y",
      gradient: "#a8edea, #fed6e3",
    },
    {
      id: 23,
      title: "Ganjifa Card Making",
      state: "Odisha",
      location: "Puri",
      description:
        "Traditional circular playing cards on cloth and wood. Hand-painted with natural colors depicting deities.",
      wood: "Thin Wood",
      famousFor: "Playing Cards",
      rating: 8.3,

      videoId: "YplRaKayHBo",
      gradient: "#ffecd2, #fcb69f",
    },
    {
      id: 24,
      title: "Kerala Wood Carving",
      state: "Kerala",
      location: "Thrissur",
      description:
        "Teak wood carvings for temple architecture. Features peacock and floral motifs in traditional style.",
      wood: "Teak",
      famousFor: "Temple Doors",
      rating: 9.0,

      videoId: "7ZGLJdTrGSg",
      gradient: "#f5af19, #f12711",
    },
    {
      id: 25,
      title: "Rajasthani Puppet Making",
      state: "Rajasthan",
      location: "Jaipur",
      description:
        "Wooden string puppets (Kathputli) with colorful costumes. Traditional folk art for storytelling performances.",
      wood: "Light Wood",
      famousFor: "Kathputli",
      rating: 8.9,

      videoId: "a1N6zZv4QJI",
      gradient: "#ff9a9e, #fecfef",
    },
    {
      id: 26,
      title: "Goa Furniture Craft",
      state: "Goa",
      location: "Panjim",
      description:
        "Portuguese-influenced carved wooden furniture. Features ornate colonial-style designs.",
      wood: "Rosewood",
      famousFor: "Colonial Furniture",
      rating: 8.6,

      videoId: "Pgd-dbt2FXI",
      gradient: "#fbc2eb, #a6c1ee",
    },
    {
      id: 27,
      title: "Bengal Wooden Dolls",
      state: "West Bengal",
      location: "Natungram",
      description:
        "Traditional wooden dolls depicting deities and folk characters. Natural paint and simple designs.",
      wood: "Neem",
      famousFor: "Folk Dolls",
      rating: 8.4,

      videoId: "YplRaKayHBo",
      gradient: "#89f7fe, #66a6ff",
    },
    {
      id: 28,
      title: "Mizoram Bamboo Furniture",
      state: "Mizoram",
      location: "Aizawl",
      description:
        "Traditional bamboo furniture and household items. Eco-friendly Mizo craft with functional designs.",
      wood: "Bamboo",
      famousFor: "Furniture Making",
      rating: 8.3,

      videoId: "X8fy07Qbfrw",
      gradient: "#667eea, #764ba2",
    },
  ],
};

// ==================== RENDER & EVENT HANDLERS ====================
let currentCategory = "all";
const craftsGrid = document.getElementById("craftsGrid");
const videoModal = document.getElementById("videoModal");
const videoFrame = document.getElementById("videoFrame");
const modalClose = document.getElementById("modalClose");
const categoryPills = document.querySelectorAll(".category-pill");

function renderCrafts(category) {
  craftsGrid.innerHTML = "";
  let craftsToShow = [];

  if (category === "all") {
    craftsToShow = [
      ...craftsData.sarees,
      ...craftsData.sculptures,
      ...craftsData.paintings,
      ...craftsData.pottery,
      ...craftsData.woodwork,
    ];
  } else if (craftsData[category]) {
    craftsToShow = craftsData[category];
  }

  craftsToShow.forEach((craft, index) => {
    const card = createCraftCard(craft, index);
    craftsGrid.appendChild(card);
  });
}

function createCraftCard(craft, index) {
  const card = document.createElement("div");
  card.className = "craft-card";
  card.style.animationDelay = `${(index % 6) * 0.05}s`;

  const infoLabel =
    craft.fabric ||
    craft.material ||
    craft.medium ||
    craft.technique ||
    craft.wood ||
    "Handmade";
  const locationText = craft.state
    ? `${craft.location}, ${craft.state}`
    : craft.location;

  card.innerHTML = `
    <div class="card-thumbnail" style="${craft.image ? "" : `background: linear-gradient(135deg, ${craft.gradient})`}">
      ${craft.image ? `<img src="${craft.image}" alt="${craft.title}" onerror="this.style.display='none'; this.parentElement.style.background='linear-gradient(135deg, ${craft.gradient})';">` : ""}
      <div class="play-overlay">
        <div class="play-icon"></div>
      </div>
    </div>
    <div class="card-content">
      <div class="card-header">
        <h3 class="card-title">${craft.title}</h3>
        <div class="card-rating">
          <span class="star-icon">★</span>
          <span class="rating-value">${craft.rating}/10</span>
        </div>
      </div>
      <div class="card-location">
        <span class="location-icon">📍</span>
        <span>${locationText}</span>
      </div>
      <p class="card-description">${craft.description}</p>
      <div class="card-footer">
        <span class="info-tag">✨ ${infoLabel}</span>
        <span class="info-tag">🏆 ${craft.famousFor}</span>
      </div>
    </div>
  `;

  card.addEventListener("click", () => openVideo(craft.videoId));
  return card;
}

function openVideo(videoId) {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  videoFrame.src = embedUrl;
  videoModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeVideo() {
  videoFrame.src = "";
  videoModal.classList.remove("active");
  document.body.style.overflow = "auto";
}

categoryPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    categoryPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    renderCrafts(pill.getAttribute("data-category"));
  });
});

modalClose.addEventListener("click", closeVideo);
document.querySelector(".modal-backdrop").addEventListener("click", closeVideo);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeVideo();
});

renderCrafts("sarees");
