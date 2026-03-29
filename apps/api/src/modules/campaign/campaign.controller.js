const { Campaign, CampaignProduct, Product, sequelize } = require('../../database/models');
const { uploadAndProcessImage } = require('../../services/image.service');

// @desc    Get all active campaigns
// @route   GET /api/v1/campaigns
// @access  Public
const getCampaigns = async (req, res, next) => {
    try {
        const campaigns = await Campaign.findAll({
            where: { status: 'active' },
            order: [['start_date', 'DESC']]
        });
        res.json(campaigns);
    } catch (error) {
        next(error);
    }
};

// @desc    Get single campaign with products
// @route   GET /api/v1/campaigns/:slug
// @access  Public
const getCampaign = async (req, res, next) => {
    try {
        const campaign = await Campaign.findOne({
            where: { slug: req.params.slug },
            include: [
                {
                    model: Product,
                    as: 'products',
                    attributes: ['id', 'title', 'slug', 'base_price', 'main_image'],
                    through: { attributes: ['discount_type', 'discount_value'] } // Include pivot data
                }
            ]
        });

        if (campaign) {
            res.json(campaign);
        } else {
            res.status(404).json({ message: 'Campaign not found' });
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create a campaign
// @route   POST /api/v1/campaigns
// @access  Private/Admin
const createCampaign = async (req, res, next) => {
    try {
        const { name, slug, start_date, end_date, status, products } = req.body;
        // products is expected to be an array of objects: [{ product_id: 1, discount_type: 'percent', discount_value: 10 }]

        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadAndProcessImage(req.file.buffer, 'campaigns', 1200); // larger image for banners
        }

        const t = await sequelize.transaction();

        try {
            const campaign = await Campaign.create({
                name,
                slug,
                start_date,
                end_date,
                status: status || 'active',
                image: imageUrl
            }, { transaction: t });

            // Add products to campaign
            if (products && Array.isArray(products) && products.length > 0) {
                // Need to parse if sent via FormData
                let productsArr = products;
                if (typeof products === 'string') {
                    productsArr = JSON.parse(products);
                }

                const campaignProducts = productsArr.map(p => ({
                    campaign_id: campaign.id,
                    product_id: p.product_id,
                    discount_type: p.discount_type,
                    discount_value: p.discount_value
                }));

                await CampaignProduct.bulkCreate(campaignProducts, { transaction: t });
            }

            await t.commit();
            res.status(201).json(campaign);
        } catch (dbError) {
            await t.rollback();
            throw dbError;
        }

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCampaigns,
    getCampaign,
    createCampaign
};
