import { Elysia, t } from "elysia";
import { openapi } from "@elysiajs/openapi";

const app = new Elysia()
  .use(openapi())
  .post("/request",
    ({ body }) => {
      return {
        message: "Success",
        data: body
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 3 }),
        email: t.String({ format: "email" }),
        age: t.Number({ minimum: 18 })
      })
    }
  )

  .get("/products/:id", 
  ({ params, query }) => {
    return { 
      message: "Product fetched", 
      id: params.id, 
      sort: query.sort 
    };
  }, 
  {
    params: t.Object({
      id: t.Numeric()
    }),
    query: t.Object({
      sort: t.Union([t.Literal('asc'), t.Literal('desc')])
    })
  }
  )
  app.get("/stats", 
  () => {
    return { total: 100, active: 50 };
  }, 
  {
    response: t.Object({
      total: t.Number(),
      active: t.Number()
    })
  }
)
app.get("/admin", 
  () => {
    return { stats: 99 };
  }, 
  {
    beforeHandle({ headers, set }) {
      if (headers.authorization !== "Bearer 123") {
        set.status = 401;
        return {
          success: false,
          message: "Unauthorized"
        };
      }
    }
  }
)
app.onAfterHandle(({ response }) => {
  return {
    success: true,
    Message: "data tersedia",
    data: response
  };
});

app.get("/product", () => {
  return { id: 1, name: "Laptop" };
})
app.onError(({ code, set }) => {
  if (code === "VALIDATION") {
    set.status = 400;
    return {
      success: false,
      error: "Validation Error"
    };
  }
});

app.post("/login", 
  ({ body }) => body, 
  {
    body: t.Object({
      email: t.String({ format: "email" }),
      password: t.String({ minLength: 8 })
    })
  }
)

  .listen(3000);


console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);