export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query
    });
    Object.assign(req, parsed);
    next();
  } catch (e) {
    res.status(422).json({ error: e.errors });
  }
};
