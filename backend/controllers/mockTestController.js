import MockTest from "../models/MockTest.js";
import {
    canManageTest,
    canViewTest,
    visibleTestsFilter,
} from "../utils/mockTestAccess.js";

// now we create the mocktest
export const createMockTest = async (req, res) => {
    try {
        const {title,description,subject,duration,totalQuestions,difficulty,status,} = req.body;

        if (!title ||!description ||!duration ||!totalQuestions ||!difficulty ||!status
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const mockTest = await MockTest.create({title, description, subject, duration,totalQuestions,difficulty,status, createdBy: req.student._id});

        res.status(201).json({
            success: true,
            message: "Mock Test created successfully",
            mockTest,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// fetching all mocktests by find()
export const getAllMockTests = async (req, res) => {
    try {
        const mockTests = await MockTest.find(visibleTestsFilter(req.student));

        res.status(200).json({
            success: true,
            count: mockTests.length,
            mockTests,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// fetching only single mocktest by findbyid()
export const getMockTestById = async (req, res) => {
    try {
        const mockTest = await MockTest.findById(req.params.id);

        // Report hidden drafts as missing so their existence is not revealed.
        if (!mockTest || !canViewTest(req.student, mockTest)) {
            return res.status(404).json({
                success: false,
                message: "Mock Test not found",
            });
        }

        res.status(200).json({
            success: true,
            mockTest,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// now we Update Mock Test by findByIdAndUpdate
export const updateMockTest = async (req, res) => {
    try {
        const {title,description,subject,duration,totalQuestions,difficulty,status,} = req.body;

        // now we Validate required fields
        if (!title || !description || !duration || !totalQuestions || !difficulty || !status)
             {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields",
            });
        }

        const existingTest = await MockTest.findById(req.params.id);

        if (!existingTest) {
            return res.status(404).json({
                success: false,
                message: "Mock Test not found",
            });
        }

        if (!canManageTest(req.student, existingTest)) {
            return res.status(403).json({
                success: false,
                message: "You can only edit mock tests you created.",
            });
        }

        const mockTest = await MockTest.findByIdAndUpdate(req.params.id,
            {title,description,subject,duration,totalQuestions,difficulty,status},
            {
                new: true,
                runValidators: true,
            }
        );

        if (!mockTest) {
            return res.status(404).json({
                success: false,
                message: "Mock Test not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Mock Test updated successfully",
            mockTest,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Mock Test
export const deleteMockTest = async (req, res) => {
    try {
        const existingTest = await MockTest.findById(req.params.id);

        if (!existingTest) {
            return res.status(404).json({
                success: false,
                message: "Mock Test not found",
            });
        }

        if (!canManageTest(req.student, existingTest)) {
            return res.status(403).json({
                success: false,
                message: "You can only delete mock tests you created.",
            });
        }

        const mockTest = await MockTest.findByIdAndDelete(req.params.id);

        if (!mockTest) {
            return res.status(404).json({
                success: false,
                message: "Mock Test not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Mock Test deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};