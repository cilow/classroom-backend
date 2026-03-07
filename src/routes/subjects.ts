import express from "express";
import { or, ilike, and, sql, eq, desc } from "drizzle-orm";
import { subjects, departments } from "../db/schema";
import { db } from "../db";

const router = express.Router();

// get all subjects with optional search, filter and pagination
router.get("/", async (req, res) => {
  try {
    const { search, department } = req.query;

    // Parse pagination safely
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 10)));
    const offset = (page - 1) * limit;

    const filterConditions = [];

    // search by subject name or code
    if (typeof search === "string" && search.trim()) {
      const q = search.trim();
      filterConditions.push(
        or(ilike(subjects.name, `%${q}%`), ilike(subjects.code, `%${q}%`)),
      );
    }

    // match department name
    if (typeof department === "string" && department.trim()) {
      const d = department.trim();
      filterConditions.push(ilike(departments.name, `%${d}%`));
    }

    const whereCondition =
      filterConditions.length > 0 ? and(...filterConditions) : undefined;

    // Count total
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereCondition);

    const totalCount = Number(countResult[0]?.count ?? 0);

    // Fetch data (nested to avoid key collisions)
    const subjectList = await db
      .select({
        subject: subjects,
        department: departments,
      })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereCondition)
      .orderBy(desc(subjects.createdAt))
      .limit(limit)
      .offset(offset);

    res.status(200).json({
      data: subjectList,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error in subjects route:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
