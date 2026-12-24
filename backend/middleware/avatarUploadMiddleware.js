import multer from "multer";

const MAX_SIZE_MB = 2;

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: 1 },
}).single("avatar");

export const avatarUpload = (req, res, next) =>
    upload(req, res, (error) => {
        if (!error) return next();

        return res.status(400).json({
            success: false,
            message:
                error.code === "LIMIT_FILE_SIZE"
                    ? `The image must be ${MAX_SIZE_MB} MB or smaller.`
                    : "The image could not be read.",
        });
    });
