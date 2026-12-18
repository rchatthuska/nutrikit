import { Component } from "react";
import { Card, CardBody, Badge } from "reactstrap";
import { NUTRIENTS, percentDV, isHigh, formatGrams } from "./nutrition.js";

class NutritionLabel extends Component {
  render() {
    const nutrition = this.props.nutrition;

    return (
      <Card className="nutrition-label">
        <CardBody>
          <h2 className="nutrition-title">Nutrition Facts</h2>
          <div className="nutrition-subtitle">{this.props.title}</div>
          <div className="nutrition-calories">
            <span>Calories</span>
            <span>{nutrition.calories}</span>
          </div>
          <div className="nutrition-dv-head">% Daily Value*</div>
          {NUTRIENTS.map((nutrient) => {
            const amount = nutrition[nutrient.key];
            const percent = percentDV(nutrient, amount);
            const high = isHigh(nutrient, amount);
            return (
              <div
                key={nutrient.key}
                className={"nutrition-row" + (nutrient.indent ? " indent" : "")}
              >
                <span>
                  {nutrient.indent ? nutrient.label : <strong>{nutrient.label}</strong>}{" "}
                  {formatGrams(amount)}g
                </span>
                <span>
                  {high && (
                    <Badge color={nutrient.highColor} className="me-2">
                      High
                    </Badge>
                  )}
                  {percent !== null && <strong>{percent}%</strong>}
                </span>
              </div>
            );
          })}
          <p className="nutrition-footnote">
            * % Daily Value is based on a 2,000 calorie diet. 20% or more is high.
          </p>
        </CardBody>
      </Card>
    );
  }
}

export default NutritionLabel;
