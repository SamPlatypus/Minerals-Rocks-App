import { createFileRoute } from "@tanstack/react-router";
import { FieldBench } from "@/components/field-bench";

export const Route = createFileRoute("/")({
  component: FieldBench,
});
