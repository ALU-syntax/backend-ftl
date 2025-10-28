export const validate = (schema) => (req, res, next) => {
  try {
    // console.log("Validating:", {
    //   params: req.params,
    //   query: req.query,
    //   body: req.body,
    // });
    schema.parse({
      params: req.params,
      query: req.query,
      body: req.body,
    });
    next();
  } catch (err) {
    console.error("Zod validation error:", err.errors);
    return res.status(422).json({ errors: err.errors });
  }
};
