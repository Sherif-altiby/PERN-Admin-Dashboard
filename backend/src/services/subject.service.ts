import { eq, ilike, or, and, desc, sql, getTableColumns } from "drizzle-orm";
import { departments, subjects } from "../db/schema/index";
import { db } from "../db/index";


export const subjectsService = async ( search: string, department: string, page = 1, limit = 10) => {
     const currentPage = Math.max(1, +page);
     const limitPerPage = Math.max(1, +limit);
     const offset = (currentPage - 1) * limitPerPage;

     const filterConditions = [];

     if (search) {filterConditions.push( or( ilike(subjects.name, `%${search}%`), ilike(subjects.code, `%${search}%`) ))}

     if (department) { filterConditions.push(ilike(departments.name, `%${department}%`));}

    const whereClause = filterConditions.length > 0 ? and(...filterConditions) : undefined;

     // Count query MUST include the join
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereClause);

    const totalCount = countResult[0]?.count ?? 0;

     // Data query
    const subjectsList = await db
      .select({
        ...getTableColumns(subjects),
        department: {
          ...getTableColumns(departments),
        },
      })
      .from(subjects)
      .leftJoin(departments, eq(subjects.departmentId, departments.id))
      .where(whereClause)
      .orderBy(desc(subjects.createdAt))
      .limit(limitPerPage)
      .offset(offset);

      return {
      data: subjectsList,
      pagination: {
        page: currentPage,
        limit: limitPerPage,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitPerPage),
      },
    }
};